import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

describe("proxy auth redirects", () => {
  it("sends signed-out dashboard deep links to sign-in with next", () => {
    const response = proxy(
      new NextRequest(
        "http://localhost:3000/dashboard/reports/demo-sample-report-v1?tab=spec",
      ),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/sign-in?next=%2Fdashboard%2Freports%2Fdemo-sample-report-v1%3Ftab%3Dspec",
    );
  });

  it("sends signed-out /onboarding to the first onboarding step target", () => {
    const response = proxy(new NextRequest("http://localhost:3000/onboarding"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/sign-in?next=%2Fonboarding%2Fstep-1",
    );
  });

  it("passes through with a session cookie and stores the return path", () => {
    const response = proxy(
      new NextRequest("http://localhost:3000/dashboard/search?q=ai", {
        headers: { cookie: "better-auth.session_token=test" },
      }),
    );

    expect(response.status).toBe(200);
    expect(
      response.headers.get("x-middleware-request-x-threddiq-pathname"),
    ).toBe("/dashboard/search?q=ai");
  });

  it("accepts the secure session cookie name", () => {
    const response = proxy(
      new NextRequest("http://localhost:3000/dashboard", {
        headers: { cookie: "__Secure-better-auth.session_token=test" },
      }),
    );

    expect(response.status).toBe(200);
  });
});
