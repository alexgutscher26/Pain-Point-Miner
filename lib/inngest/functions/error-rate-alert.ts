import { inngest } from "../client";
import { runErrorRateAlertCheck } from "@/lib/ops-alerts";

/**
 * Rolling error-rate monitor.
 *
 * Every 5 minutes, checks whether failed mining runs exceed the configured
 * error-rate threshold (default 5%) in a rolling 10-minute window and alerts
 * admins when the breach is new.
 */
export const errorRateAlertMonitor = inngest.createFunction(
  {
    id: "error-rate-alert-monitor",
    name: "Error Rate Alert Monitor",
    triggers: [{ cron: "*/5 * * * *" }],
  },
  async ({ step }) => {
    const result = await step.run("check-rolling-error-rate", async () => {
      return runErrorRateAlertCheck();
    });

    return {
      message: result.notified
        ? "Error rate alert sent"
        : "Error rate within threshold",
      result,
    };
  },
);
