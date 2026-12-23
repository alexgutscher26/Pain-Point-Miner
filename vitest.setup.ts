import { vi } from "vitest";

vi.mock("next/server", () => {
  return {
    NextResponse: {
      json: vi.fn(
        (body: unknown, init?: { status?: number; headers?: HeadersInit }) => {
          return {
            status: init?.status ?? 200,
            headers: new Headers(init?.headers),
            json: async () => body,
          };
        },
      ),
    },
  };
});
