import { describe, expect, it } from "vitest";
import {
  buildSignInRedirectPath,
  buildSignInRedirectPathFromHeaders,
  getSafeNextPath,
  RETURN_PATH_HEADER,
  SIGN_IN_FALLBACK_PATH,
  withNextParam,
} from "@/lib/auth-redirect";

describe("getSafeNextPath", () => {
  it("accepts internal paths with query strings", () => {
    expect(
      getSafeNextPath("/dashboard/reports/demo-sample-report-v1?tab=spec"),
    ).toBe("/dashboard/reports/demo-sample-report-v1?tab=spec");
  });

  it("falls back when next is missing", () => {
    expect(getSafeNextPath(null)).toBe("/dashboard");
    expect(getSafeNextPath("")).toBe("/dashboard");
  });

  it("rejects external and protocol-relative URLs", () => {
    expect(getSafeNextPath("https://evil.example")).toBe("/dashboard");
    expect(getSafeNextPath("//evil.example/path")).toBe("/dashboard");
    expect(getSafeNextPath("/\\evil.example")).toBe("/dashboard");
  });

  it("rejects auth loops and API routes", () => {
    expect(getSafeNextPath("/sign-in")).toBe("/dashboard");
    expect(getSafeNextPath("/sign-up?next=%2Fdashboard")).toBe("/dashboard");
    expect(getSafeNextPath("/api/events")).toBe("/dashboard");
  });

  it("supports a custom fallback", () => {
    expect(getSafeNextPath(null, "/dashboard/search")).toBe(
      "/dashboard/search",
    );
  });
});

describe("buildSignInRedirectPath", () => {
  it("keeps internal deep links through sign-in", () => {
    expect(
      buildSignInRedirectPath("/dashboard/reports/demo-sample-report-v1"),
    ).toBe("/sign-in?next=%2Fdashboard%2Freports%2Fdemo-sample-report-v1");
    expect(buildSignInRedirectPath("/onboarding/step-1?niche=saas")).toBe(
      "/sign-in?next=%2Fonboarding%2Fstep-1%3Fniche%3Dsaas",
    );
  });

  it("drops unsafe targets and does not default sign-in to /dashboard", () => {
    expect(buildSignInRedirectPath("https://evil.example")).toBe("/sign-in");
    expect(buildSignInRedirectPath("/sign-in")).toBe("/sign-in");
    expect(SIGN_IN_FALLBACK_PATH).toBe("/dashboard/search");
  });

  it("reads the return path header set by the proxy", () => {
    expect(
      buildSignInRedirectPathFromHeaders(
        new Headers({
          [RETURN_PATH_HEADER]:
            "/dashboard/reports/demo-sample-report-v1?tab=spec",
        }),
      ),
    ).toBe(
      "/sign-in?next=%2Fdashboard%2Freports%2Fdemo-sample-report-v1%3Ftab%3Dspec",
    );
    expect(buildSignInRedirectPathFromHeaders(new Headers())).toBe("/sign-in");
  });
});

describe("withNextParam", () => {
  it("adds encoded next only when a safe value exists", () => {
    expect(withNextParam("/sign-up", "/dashboard/search")).toBe(
      "/sign-up?next=%2Fdashboard%2Fsearch",
    );
    expect(withNextParam("/sign-up", "https://evil.example")).toBe("/sign-up");
    expect(withNextParam("/sign-up", null)).toBe("/sign-up");
  });

  it("appends next to paths that already have query parameters", () => {
    expect(
      withNextParam("/onboarding/step-2?niche=saas", "/dashboard/search"),
    ).toBe("/onboarding/step-2?niche=saas&next=%2Fdashboard%2Fsearch");
  });
});
