import Stripe from "stripe";
import { db } from "@/lib/db";
import { user, userPreferences, purchasedCredits } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { normalizeBillingPlan } from "@/lib/plan-gating";
import { requireEnv } from "@/lib/env";
import { trackServerFunnelEvent } from "@/lib/funnel";
import { BILLING_AUDIT_EVENTS, recordBillingAuditEvent } from "@/lib/audit-log";

export function getStripeClient(): Stripe {
  const stripeKey = requireEnv("STRIPE_SECRET_KEY");
  return new Stripe(stripeKey, {
    apiVersion: "2025-01-27.acacia" as any,
  });
}

export function constructStripeEvent(
  body: string,
  signature: string,
  secret?: string,
): Stripe.Event {
  const webhookSecret = secret || requireEnv("STRIPE_WEBHOOK_SECRET");
  const stripe = getStripeClient();
  return stripe.webhooks.constructEvent(body, signature, webhookSecret);
}

export async function processStripeWebhookEvent(
  event: Stripe.Event,
): Promise<{ handled: boolean; message?: string }> {
  // 1. checkout.session.completed
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const type = session.metadata?.type as string;
    const userId = session.metadata?.userId as string;

    if (!userId) {
      return { handled: true, message: "No userId in session metadata" };
    }

    if (type === "ltd_purchase") {
      const tier = session.metadata?.ltdTier as "founder" | "professional";
      const amountPaid = parseFloat(session.metadata?.amountPaid || "0");

      console.log(`[Webhook] Processing tier upgrade for ${userId} to ${tier}`);

      let previousUser:
        | {
            plan?: string | null;
            ltdTier?: string | null;
          }
        | null
        | undefined = null;
      try {
        previousUser = await db.query.user.findFirst({
          where: eq(user.id, userId),
          columns: { plan: true, ltdTier: true },
        });
      } catch {
        previousUser = null;
      }

      await db
        .update(user)
        .set({
          ltdTier: tier,
          ltdPricePaid: amountPaid,
          stripeCustomerId: (session.customer as string) || undefined,
          updatedAt: new Date(),
        })
        .where(eq(user.id, userId));

      await recordBillingAuditEvent({
        event: BILLING_AUDIT_EVENTS.LTD_REDEEMED,
        userId,
        actorId: userId,
        actorType: "stripe_webhook",
        requestId: event.id ?? null,
        source: "stripe_webhook",
        resourceType: "checkout_session",
        resourceId: session.id ?? null,
        amountUsd: Number.isFinite(amountPaid) ? amountPaid : null,
        credits: 0,
        planFrom:
          previousUser?.ltdTier && previousUser.ltdTier !== "none"
            ? previousUser.ltdTier
            : (previousUser?.plan ?? null),
        planTo: tier ?? null,
        ltdTier: tier ?? null,
        metadata: {
          stripeEventId: event.id ?? null,
          checkoutSessionId: session.id ?? null,
          customerId:
            typeof session.customer === "string"
              ? session.customer
              : (session.customer?.id ?? null),
        },
      });
    } else if (type === "credit_topup") {
      const credits = parseInt(session.metadata?.credits || "0");
      console.log(
        `[Webhook] Processing credit top-up for ${userId}: +${credits}`,
      );

      await db.insert(purchasedCredits).values({
        id: crypto.randomUUID(),
        userId,
        amount: credits,
        updatedAt: new Date(),
      });

      const metadataAmount = Number(session.metadata?.amountPaid);
      const amountUsd =
        session.metadata?.amountPaid !== undefined &&
        Number.isFinite(metadataAmount)
          ? metadataAmount
          : typeof session.amount_total === "number"
            ? session.amount_total / 100
            : null;

      await recordBillingAuditEvent({
        event: BILLING_AUDIT_EVENTS.CREDITS_PURCHASED,
        userId,
        actorId: userId,
        actorType: "stripe_webhook",
        requestId: event.id ?? null,
        source: "stripe_webhook",
        resourceType: "checkout_session",
        resourceId: session.id ?? null,
        amountUsd,
        credits: Number.isFinite(credits) ? credits : 0,
        metadata: {
          pack: session.metadata?.pack ?? null,
          stripeEventId: event.id ?? null,
          checkoutSessionId: session.id ?? null,
        },
      });
    }

    // Loops notification
    const customerEmail = session.customer_details?.email;
    if (customerEmail) {
      try {
        const { sendLoopsEvent } = await import("@/lib/loops/service");
        await sendLoopsEvent(customerEmail, "payment_received", {
          type: type || "purchase",
          amount:
            parseFloat(session.metadata?.amountPaid || "0") ||
            (session.amount_total ? session.amount_total / 100 : 0),
          credits: parseInt(session.metadata?.credits || "0"),
          ltdTier: session.metadata?.ltdTier || "",
        });
      } catch (err) {
        console.error("[Webhook] Loops event error:", err);
      }
    }

    // Shared Anniversary Logic
    const existingPrefs = await db.query.userPreferences.findFirst({
      where: eq(userPreferences.userId, userId),
    });

    if (!existingPrefs?.anniversaryDate) {
      await db
        .insert(userPreferences)
        .values({
          id: crypto.randomUUID(),
          userId,
          anniversaryDate: new Date(),
        })
        .onConflictDoUpdate({
          target: userPreferences.userId,
          set: { anniversaryDate: new Date() },
        });
    }

    const metadata = session.metadata ?? {};
    const metadataAmount = metadata.amountPaid
      ? Number(metadata.amountPaid)
      : undefined;
    const amount =
      typeof metadataAmount === "number" && Number.isFinite(metadataAmount)
        ? metadataAmount
        : typeof session.amount_total === "number"
          ? session.amount_total / 100
          : undefined;

    trackServerFunnelEvent(
      "checkout_completed",
      {
        kind: type ?? "unknown",
        tier: metadata.ltdTier ?? null,
        credits: metadata.credits ?? null,
        amount: amount ?? null,
        userId,
        checkoutSessionId: session.id ?? null,
        attributionSource: metadata.attributionSource ?? null,
        utmSource: metadata.utmSource ?? null,
        utmMedium: metadata.utmMedium ?? null,
        utmCampaign: metadata.utmCampaign ?? null,
        utmContent: metadata.utmContent ?? null,
        utmTerm: metadata.utmTerm ?? null,
        signupReferrer: metadata.signupReferrer ?? null,
      },
      { source: "webhook" },
    );

    return {
      handled: true,
      message: "Checkout session completed successfully",
    };
  }

  // 2. customer.subscription.updated
  if (event.type === "customer.subscription.updated") {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer?.id;
    const userId = subscription.metadata?.userId;

    let targetUser = userId
      ? await db.query.user.findFirst({ where: eq(user.id, userId) })
      : customerId
        ? await db.query.user.findFirst({
            where: eq(user.stripeCustomerId, customerId),
          })
        : null;

    if (!targetUser && customerId) {
      targetUser = await db.query.user.findFirst({
        where: eq(user.stripeCustomerId, customerId),
      });
    }

    if (!targetUser) {
      console.warn(
        `[Webhook] No user found for customer.subscription.updated (customer: ${customerId}, user: ${userId})`,
      );
      return {
        handled: true,
        message: "No user found for subscription update",
      };
    }

    const status = subscription.status;
    const rawPlan =
      subscription.metadata?.plan ||
      subscription.items?.data?.[0]?.price?.nickname ||
      subscription.items?.data?.[0]?.price?.lookup_key ||
      "starter";
    const resolvedPlan = normalizeBillingPlan(rawPlan);

    const isActiveStatus =
      status === "active" || status === "past_due" || status === "trialing";

    const previousPlan = targetUser.plan ?? "starter";

    if (isActiveStatus) {
      console.log(
        `[Webhook] Updating user ${targetUser.id} plan to ${resolvedPlan} (status: ${status})`,
      );
      await db
        .update(user)
        .set({
          plan: resolvedPlan,
          stripeCustomerId: customerId || targetUser.stripeCustomerId,
          updatedAt: new Date(),
        })
        .where(eq(user.id, targetUser.id));

      if (normalizeBillingPlan(previousPlan) !== resolvedPlan) {
        await recordBillingAuditEvent({
          event: BILLING_AUDIT_EVENTS.PLAN_UPGRADED,
          userId: targetUser.id,
          actorId: targetUser.id,
          actorType: "stripe_webhook",
          requestId: event.id ?? null,
          source: "stripe_webhook",
          resourceType: "subscription",
          resourceId: subscription.id ?? null,
          planFrom: previousPlan,
          planTo: resolvedPlan,
          metadata: {
            status,
            stripeEventId: event.id ?? null,
            customerId: customerId ?? null,
          },
        });
      }
    } else if (
      status === "canceled" ||
      status === "unpaid" ||
      status === "incomplete_expired"
    ) {
      // Downgrade to starter only if user has no active LTD tier
      if (targetUser.ltdTier === "none" || !targetUser.ltdTier) {
        console.log(
          `[Webhook] Downgrading user ${targetUser.id} to starter due to inactive subscription (${status})`,
        );
        await db
          .update(user)
          .set({
            plan: "starter",
            updatedAt: new Date(),
          })
          .where(eq(user.id, targetUser.id));

        if (normalizeBillingPlan(previousPlan) !== "starter") {
          await recordBillingAuditEvent({
            event: BILLING_AUDIT_EVENTS.PLAN_DOWNGRADED,
            userId: targetUser.id,
            actorId: targetUser.id,
            actorType: "stripe_webhook",
            requestId: event.id ?? null,
            source: "stripe_webhook",
            resourceType: "subscription",
            resourceId: subscription.id ?? null,
            planFrom: previousPlan,
            planTo: "starter",
            metadata: {
              status,
              stripeEventId: event.id ?? null,
              customerId: customerId ?? null,
            },
          });
        }
      }
    }

    if (targetUser.email) {
      try {
        const { sendLoopsEvent } = await import("@/lib/loops/service");
        await sendLoopsEvent(targetUser.email, "subscription_updated", {
          status,
          plan: resolvedPlan,
          customerId: customerId || "",
        });
      } catch (err) {
        console.error("[Webhook] Loops event error:", err);
      }
    }

    return {
      handled: true,
      message: `Subscription updated for user ${targetUser.id} (${status})`,
    };
  }

  // 3. customer.subscription.deleted
  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId =
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer?.id;
    const userId = subscription.metadata?.userId;

    const targetUser = userId
      ? await db.query.user.findFirst({ where: eq(user.id, userId) })
      : customerId
        ? await db.query.user.findFirst({
            where: eq(user.stripeCustomerId, customerId),
          })
        : null;

    if (targetUser) {
      if (targetUser.ltdTier === "none" || !targetUser.ltdTier) {
        console.log(
          `[Webhook] Revoking plan access for user ${targetUser.id} on subscription deletion`,
        );
        await db
          .update(user)
          .set({
            plan: "starter",
            updatedAt: new Date(),
          })
          .where(eq(user.id, targetUser.id));

        if (normalizeBillingPlan(targetUser.plan ?? "starter") !== "starter") {
          await recordBillingAuditEvent({
            event: BILLING_AUDIT_EVENTS.PLAN_DOWNGRADED,
            userId: targetUser.id,
            actorId: targetUser.id,
            actorType: "stripe_webhook",
            requestId: event.id ?? null,
            source: "stripe_webhook",
            resourceType: "subscription",
            resourceId: subscription.id ?? null,
            planFrom: targetUser.plan ?? "starter",
            planTo: "starter",
            metadata: {
              reason: "subscription_deleted",
              stripeEventId: event.id ?? null,
              customerId: customerId ?? null,
            },
          });
        }
      }

      if (targetUser.email) {
        try {
          const { sendLoopsEvent } = await import("@/lib/loops/service");
          await sendLoopsEvent(targetUser.email, "subscription_cancelled", {
            customerId: customerId || "",
          });
        } catch (err) {
          console.error("[Webhook] Loops event error:", err);
        }
      }
    }

    return { handled: true, message: "Subscription deleted processed" };
  }

  return { handled: false, message: `Unhandled event: ${event.type}` };
}
