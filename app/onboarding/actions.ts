"use server";

import { db } from "@/lib/db";
import { user, userPreferences } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { normalizeAttributionSource } from "@/lib/attribution";
import { getServerSession } from "@/lib/auth";
import { headers } from "next/headers";

export async function completeOnboardingAction() {
  const session = await getServerSession(await headers());

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Check if preferences exist
  const existing = await db.query.userPreferences.findFirst({
    where: eq(userPreferences.userId, session.user.id),
  });

  if (existing) {
    await db
      .update(userPreferences)
      .set({ onboardingComplete: true })
      .where(eq(userPreferences.userId, session.user.id));
  } else {
    await db.insert(userPreferences).values({
      id: crypto.randomUUID(),
      userId: session.user.id,
      onboardingComplete: true,
    });
  }

  return { success: true };
}

export async function saveAttributionSourceAction(source: string | null) {
  const session = await getServerSession(await headers());

  if (!session) {
    throw new Error("Unauthorized");
  }

  const normalized = normalizeAttributionSource(source);
  if (!normalized) {
    return { success: true, saved: false };
  }

  await db
    .update(user)
    .set({ attributionSource: normalized, updatedAt: new Date() })
    .where(eq(user.id, session.user.id));

  return { success: true, saved: true };
}
