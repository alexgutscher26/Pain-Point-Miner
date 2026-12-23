import { logger } from "@/lib/logger";
import { loops } from "./client";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Syncs a user to the Loops audience.
 * Typically called on sign-up.
 */
export async function syncUserToLoops(
  email: string,
  firstName?: string,
  properties: Record<string, string | number | boolean> = {},
) {
  if (!process.env.LOOPS_API_KEY) return;

  try {
    const response = await loops.createContact({
      email,
      properties: {
        firstName: firstName ?? null,
        ...properties,
      },
    });

    if (!response.success) {
      logger.error(
        { event: "loops.sync_user_failed", email, response },
        "Failed to sync user to Loops",
      );
    } else {
      logger.info(
        { event: "loops.sync_user_succeeded", email },
        "Synced user to Loops audience",
      );
    }
  } catch (error: any) {
    if (
      error?.statusCode === 409 ||
      error?.json?.message?.includes("already in your audience")
    ) {
      logger.info(
        { event: "loops.sync_user_exists", email },
        "User is already in the Loops audience",
      );
      return;
    }
    logger.error(
      { event: "loops.sync_user_error", email, error: errorMessage(error) },
      "Error syncing user to Loops",
    );
  }
}

/**
 * Adds or updates a public newsletter subscriber in the Loops audience.
 */
export async function subscribeToLoopsNewsletter(
  email: string,
  source: string,
): Promise<boolean> {
  if (!process.env.LOOPS_API_KEY) {
    logger.error(
      { event: "loops.newsletter_misconfigured", source },
      "Cannot subscribe newsletter contact: LOOPS_API_KEY is missing",
    );
    return false;
  }

  try {
    const response = await loops.updateContact({
      email,
      properties: {
        source: `Website newsletter (${source})`,
        userGroup: "Newsletter",
        subscribed: true,
      },
    });

    if (!response.success) {
      logger.error(
        { event: "loops.newsletter_sync_failed", source, response },
        "Failed to sync newsletter contact",
      );
      return false;
    }

    logger.info(
      { event: "loops.newsletter_synced", source },
      "Newsletter contact synced",
    );
    return true;
  } catch (error) {
    logger.error(
      {
        event: "loops.newsletter_sync_error",
        source,
        error: errorMessage(error),
      },
      "Error syncing newsletter contact",
    );
    return false;
  }
}

/**
 * Sends a transactional event to a user in Loops.
 */
export async function sendLoopsEvent(
  email: string,
  eventName: string,
  properties: Record<string, string | number | boolean> = {},
) {
  logger.info(
    { event: "loops.event_sending", eventName, email },
    "Sending Loops event",
  );
  if (!process.env.LOOPS_API_KEY) {
    logger.warn(
      { event: "loops.misconfigured", eventName },
      "LOOPS_API_KEY is missing",
    );
    return;
  }

  try {
    const response = await loops.sendEvent({
      email,
      eventName,
      eventProperties: properties,
    });

    if (!response.success) {
      logger.error(
        { event: "loops.event_failed", eventName, email, response },
        "Failed to send Loops event",
      );
    } else {
      logger.info(
        { event: "loops.event_sent", eventName, email },
        "Sent Loops event",
      );
    }
  } catch (error) {
    logger.error(
      {
        event: "loops.event_error",
        eventName,
        email,
        error: errorMessage(error),
      },
      "Error sending Loops event",
    );
  }
}

/**
 * Sends a notification when a mining run fails.
 */
export async function sendScanFailedNotification(
  email: string,
  keyword: string,
  error: string,
) {
  await sendLoopsEvent(email, "scan_failed", { keyword, error });
}

/**
 * Sends a notification when a user's credits are running low.
 */
export async function sendLowCreditsNotification(
  email: string,
  remainingCredits: number,
) {
  await sendLoopsEvent(email, "low_credits", { remainingCredits });
}

/**
 * Sends a welcome email programmatically with built HTML
 */
export async function sendWelcomeEmailProgrammatically(
  email: string,
  firstName: string,
  scanUrl: string,
) {
  if (!process.env.LOOPS_API_KEY) return;

  try {
    const { render } = await import("@react-email/components");
    const { WelcomeEmail } = await import("../../emails/WelcomeEmail");

    const htmlBody = await render(WelcomeEmail({ firstName, scanUrl }));

    // Note: You must configure a Transactional Email in Loops.so and grab its ID.
    // Add an 'html' variable in the template.
    const response = await loops.sendTransactionalEmail({
      transactionalId: process.env.LOOPS_WELCOME_TRANSACTIONAL_ID || "cm2xxxx",
      email,
      dataVariables: {
        html: htmlBody,
        firstName, // In case you want to use it directly in the UI template
      },
    });

    if (!response.success) {
      logger.error(
        { event: "loops.welcome_email_failed", email, response },
        "Failed to send welcome email programmatically",
      );
    } else {
      logger.info(
        { event: "loops.welcome_email_sent", email },
        "Sent programmatic welcome email",
      );
    }
  } catch (error) {
    logger.error(
      {
        event: "loops.welcome_email_error",
        email,
        error: errorMessage(error),
      },
      "Error sending welcome email programmatically",
    );
  }
}

/**
 * Sends a Report Ready email programmatically with built HTML
 */
export async function sendReportReadyEmailProgrammatically(
  email: string,
  keyword: string,
  painPointsFound: number,
  reportUrl: string,
  topPainPoints: { title: string; excerpt: string; score: number }[],
) {
  if (!process.env.LOOPS_API_KEY) return;

  try {
    const { render } = await import("@react-email/components");
    const { ReportReadyEmail } = await import("../../emails/ReportReadyEmail");

    const htmlBody = await render(
      ReportReadyEmail({
        keyword,
        painPointsFound,
        reportUrl,
        topPainPoints,
      }),
    );

    const response = await loops.sendTransactionalEmail({
      transactionalId:
        process.env.LOOPS_REPORT_READY_TRANSACTIONAL_ID || "cm2xxxy",
      email,
      dataVariables: {
        html: htmlBody,
      },
    });

    if (!response.success) {
      logger.error(
        { event: "loops.report_ready_email_failed", email, response },
        "Failed to send report ready email",
      );
    } else {
      logger.info(
        { event: "loops.report_ready_email_sent", email },
        "Sent report ready email",
      );
    }
  } catch (error) {
    logger.error(
      {
        event: "loops.report_ready_email_error",
        email,
        error: errorMessage(error),
      },
      "Error sending report ready email",
    );
  }
}

/**
 * Sends a Weekly Digest email programmatically with built HTML
 */
export async function sendWeeklyDigestEmailProgrammatically(
  email: string,
  firstName: string,
  topOpportunities: { title: string; score: number; niche: string }[],
  trendingKeyword: string,
  scansRemaining: number | null,
  unsubscribeUrl: string,
) {
  if (!process.env.LOOPS_API_KEY) return;

  try {
    const { render } = await import("@react-email/components");
    const { WeeklyDigestEmail } =
      await import("../../emails/WeeklyDigestEmail");

    const htmlBody = await render(
      WeeklyDigestEmail({
        firstName,
        topOpportunities,
        trendingKeyword,
        scansRemaining,
        unsubscribeUrl,
      }),
    );

    const response = await loops.sendTransactionalEmail({
      transactionalId:
        process.env.LOOPS_WEEKLY_DIGEST_TRANSACTIONAL_ID || "cm2xxxz",
      email,
      dataVariables: {
        html: htmlBody,
      },
    });

    if (!response.success) {
      logger.error(
        { event: "loops.weekly_digest_email_failed", email, response },
        "Failed to send weekly digest email",
      );
    } else {
      logger.info(
        { event: "loops.weekly_digest_email_sent", email },
        "Sent weekly digest email",
      );
    }
  } catch (error) {
    logger.error(
      {
        event: "loops.weekly_digest_email_error",
        email,
        error: errorMessage(error),
      },
      "Error sending weekly digest email",
    );
  }
}

/**
 * Sends a Reset Password email programmatically with built HTML
 */
export async function sendResetPasswordEmailProgrammatically(
  email: string,
  resetLink: string,
) {
  if (!process.env.LOOPS_API_KEY) return;

  try {
    const { render } = await import("@react-email/components");
    const { ResetPasswordEmail } =
      await import("../../emails/ResetPasswordEmail");

    const htmlBody = await render(
      ResetPasswordEmail({ userEmail: email, resetLink }),
    );

    // Use the Reset Password Transactional ID
    const response = await loops.sendTransactionalEmail({
      transactionalId:
        process.env.LOOPS_RESET_PASSWORD_TRANSACTIONAL_ID || "cm2xxxx",
      email,
      dataVariables: {
        html: htmlBody,
      },
    });

    if (!response.success) {
      logger.error(
        { event: "loops.reset_password_email_failed", email, response },
        "Failed to send reset password email",
      );
    } else {
      logger.info(
        { event: "loops.reset_password_email_sent", email },
        "Sent reset password email",
      );
    }
  } catch (error) {
    logger.error(
      {
        event: "loops.reset_password_email_error",
        email,
        error: errorMessage(error),
      },
      "Error sending reset password email",
    );
  }
}
