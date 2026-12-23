import { beforeEach, describe, expect, it, vi } from "vitest";

const { subscribeMock } = vi.hoisted(() => ({
  subscribeMock: vi.fn(),
}));

vi.mock("@/lib/loops/service", () => ({
  subscribeToLoopsNewsletter: (...args: unknown[]) => subscribeMock(...args),
}));

import { POST } from "@/app/api/newsletter/route";

function makeRequest(
  body: unknown,
  ip: string,
  extraHeaders: Record<string, string> = {},
) {
  return new Request("http://localhost/api/newsletter", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
      ...extraHeaders,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/newsletter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("normalizes the email and subscribes with the page source", async () => {
    subscribeMock.mockResolvedValueOnce(true);

    const res = await POST(
      makeRequest(
        { email: "  Reader@Example.com ", source: "blog" },
        "10.0.0.1",
      ),
    );

    expect(res.status).toBe(200);
    expect(subscribeMock).toHaveBeenCalledWith("reader@example.com", "blog");
    await expect(res.json()).resolves.toMatchObject({ success: true });
  });

  it("rejects an invalid email address", async () => {
    const res = await POST(
      makeRequest({ email: "not-an-email", source: "blog" }, "10.0.0.2"),
    );

    expect(res.status).toBe(400);
    expect(subscribeMock).not.toHaveBeenCalled();
    await expect(res.json()).resolves.toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Enter a valid email address.",
    });
  });

  it("rejects an unknown source", async () => {
    const res = await POST(
      makeRequest(
        { email: "reader@example.com", source: "unknown" },
        "10.0.0.3",
      ),
    );

    expect(res.status).toBe(400);
    expect(subscribeMock).not.toHaveBeenCalled();
  });

  it("rejects a missing source", async () => {
    const res = await POST(
      makeRequest({ email: "reader@example.com" }, "10.0.0.8"),
    );

    expect(res.status).toBe(400);
    expect(subscribeMock).not.toHaveBeenCalled();
  });

  it("accepts a honeypot submission without calling Loops", async () => {
    const res = await POST(
      makeRequest(
        {
          email: "bot@example.com",
          source: "blog",
          website: "spam.example.com",
        },
        "10.0.0.4",
      ),
    );

    expect(res.status).toBe(200);
    expect(subscribeMock).not.toHaveBeenCalled();
  });

  it("returns 503 when Loops cannot save the contact", async () => {
    subscribeMock.mockResolvedValueOnce(false);

    const res = await POST(
      makeRequest(
        { email: "reader@example.com", source: "resources" },
        "10.0.0.5",
      ),
    );

    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toMatchObject({
      code: "NEWSLETTER_UNAVAILABLE",
      message: "Newsletter signup is temporarily unavailable. Try again later.",
    });
  });

  it("rejects malformed JSON", async () => {
    const res = await POST(makeRequest("{not-json", "10.0.0.6"));

    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toMatchObject({ code: "INVALID_JSON" });
  });

  it("rate limits repeated signups from the same client", async () => {
    subscribeMock.mockResolvedValue(true);

    for (let i = 0; i < 5; i++) {
      const res = await POST(
        makeRequest(
          { email: `reader${i}@example.com`, source: "free-tools" },
          "10.0.0.7",
        ),
      );
      expect(res.status).toBe(200);
    }

    const blocked = await POST(
      makeRequest(
        { email: "reader6@example.com", source: "free-tools" },
        "10.0.0.7",
      ),
    );

    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
  });
});
