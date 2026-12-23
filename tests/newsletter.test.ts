import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { updateContactMock } = vi.hoisted(() => ({
  updateContactMock: vi.fn(),
}));

vi.mock("@/lib/loops/client", () => ({
  loops: {
    updateContact: (...args: unknown[]) => updateContactMock(...args),
  },
}));

import { subscribeToLoopsNewsletter } from "@/lib/loops/service";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import {
  NEWSLETTER_CONSENT,
  NEWSLETTER_PROMISE,
  NEWSLETTER_SOURCES,
} from "@/lib/newsletter";

describe("newsletter signup copy", () => {
  it("has one source list with the four public page groups", () => {
    expect(NEWSLETTER_SOURCES).toEqual([
      "blog",
      "niches",
      "resources",
      "free-tools",
    ]);
  });

  it("has a clear value promise and consent text", () => {
    expect(NEWSLETTER_PROMISE).toContain("top pain points from Reddit");
    expect(NEWSLETTER_PROMISE).toContain("One email each week");
    expect(NEWSLETTER_CONSENT).toContain("you agree to receive");
    expect(NEWSLETTER_CONSENT).toContain("unsubscribe at any time");
  });

  it("renders the shared form with promise, consent, email field, and privacy link", () => {
    const html = renderToStaticMarkup(
      createElement(NewsletterSignup, { source: "blog" }),
    );

    expect(html).toContain("Get the best Reddit pain points in your inbox");
    expect(html).toContain("One email each week");
    expect(html).toContain("you agree to receive");
    expect(html).toContain("unsubscribe at any time");
    expect(html).toContain("support@threddiq.com");
    expect(html).toContain('type="email"');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('data-newsletter-source="blog"');
  });
});

describe("subscribeToLoopsNewsletter", () => {
  beforeEach(() => {
    vi.stubEnv("LOOPS_API_KEY", "test-loops-key");
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("adds or updates the contact in the Newsletter group", async () => {
    updateContactMock.mockResolvedValueOnce({ success: true, id: "contact-1" });

    await expect(
      subscribeToLoopsNewsletter("reader@example.com", "blog"),
    ).resolves.toBe(true);

    expect(updateContactMock).toHaveBeenCalledWith({
      email: "reader@example.com",
      properties: {
        source: "Website newsletter (blog)",
        userGroup: "Newsletter",
        subscribed: true,
      },
    });
  });

  it("returns false when the Loops API call fails", async () => {
    updateContactMock.mockRejectedValueOnce(new Error("Loops is down"));

    await expect(
      subscribeToLoopsNewsletter("reader@example.com", "niches"),
    ).resolves.toBe(false);
  });

  it("returns false when the Loops API key is missing", async () => {
    vi.stubEnv("LOOPS_API_KEY", "");

    await expect(
      subscribeToLoopsNewsletter("reader@example.com", "blog"),
    ).resolves.toBe(false);
    expect(updateContactMock).not.toHaveBeenCalled();
  });
});
