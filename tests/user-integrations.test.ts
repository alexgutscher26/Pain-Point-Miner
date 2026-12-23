import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  findFirstMock,
  updateWhereMock,
  updateSetMock,
  updateMock,
  insertValuesMock,
  insertMock,
} = vi.hoisted(() => {
  const findFirstMock = vi.fn();
  const updateWhereMock = vi.fn().mockResolvedValue({});
  const updateSetMock = vi.fn().mockReturnValue({ where: updateWhereMock });
  const updateMock = vi.fn().mockReturnValue({ set: updateSetMock });
  const insertValuesMock = vi.fn().mockResolvedValue({});
  const insertMock = vi.fn().mockReturnValue({ values: insertValuesMock });
  return {
    findFirstMock,
    updateWhereMock,
    updateSetMock,
    updateMock,
    insertValuesMock,
    insertMock,
  };
});

vi.mock("@/lib/db", () => ({
  db: {
    query: {
      userPreferences: {
        findFirst: findFirstMock,
      },
    },
    update: updateMock,
    insert: insertMock,
  },
}));

import {
  parseIntegrationsFromLayout,
  saveNotionIntegration,
  saveWebhookIntegration,
  toPublicIntegrations,
} from "@/lib/user-integrations";

describe("user integrations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    updateWhereMock.mockResolvedValue({});
    updateSetMock.mockReturnValue({ where: updateWhereMock });
    updateMock.mockReturnValue({ set: updateSetMock });
    insertValuesMock.mockResolvedValue({});
    insertMock.mockReturnValue({ values: insertValuesMock });
  });

  it("parses stored integration config and strips secrets from public data", () => {
    const config = parseIntegrationsFromLayout({
      settings: {
        company: "Acme",
        integrations: {
          notion: {
            token: "ntn_secret",
            parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
          },
          webhook: {
            url: "https://hooks.example.com/events",
            secret: "whsec_secret",
            enabled: true,
          },
        },
      },
    });

    expect(config.notion?.token).toBe("ntn_secret");
    expect(config.webhook?.enabled).toBe(true);

    const publicConfig = toPublicIntegrations(config);
    expect(publicConfig).toEqual({
      notion: {
        configured: true,
        parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
        hasToken: true,
      },
      webhook: {
        configured: true,
        url: "https://hooks.example.com/events",
        enabled: true,
        hasSecret: true,
      },
    });
    expect(JSON.stringify(publicConfig)).not.toContain("ntn_secret");
    expect(JSON.stringify(publicConfig)).not.toContain("whsec_secret");
  });

  it("ignores malformed integration data", () => {
    expect(
      parseIntegrationsFromLayout({
        settings: { integrations: { notion: { token: "" }, webhook: "bad" } },
      }),
    ).toEqual({ notion: null, webhook: null });
    expect(parseIntegrationsFromLayout(null)).toEqual({
      notion: null,
      webhook: null,
    });
  });

  it("saves Notion settings while preserving other preference data", async () => {
    findFirstMock.mockResolvedValue({
      dashboardLayout: {
        panel: "open",
        settings: {
          company: "Acme",
          integrations: { webhook: null },
        },
      },
    });

    const config = await saveNotionIntegration("user-1", {
      token: "ntn_secret",
      parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
    });

    expect(updateMock).toHaveBeenCalledTimes(1);
    expect(updateSetMock).toHaveBeenCalledWith({
      dashboardLayout: expect.objectContaining({
        panel: "open",
        settings: expect.objectContaining({
          company: "Acme",
          integrations: expect.objectContaining({
            notion: {
              token: "ntn_secret",
              parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
            },
          }),
        }),
      }),
    });
    expect(config.notion?.token).toBe("ntn_secret");
  });

  it("keeps an existing token when only the parent page changes", async () => {
    findFirstMock.mockResolvedValue({
      dashboardLayout: {
        settings: {
          integrations: {
            notion: {
              token: "ntn_existing",
              parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
            },
          },
        },
      },
    });

    const config = await saveNotionIntegration("user-1", {
      parentPageId: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    });

    expect(config.notion).toEqual({
      token: "ntn_existing",
      parentPageId: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    });
  });

  it("auto-generates a webhook signing secret when none is saved", async () => {
    findFirstMock.mockResolvedValue(null);

    const result = await saveWebhookIntegration("user-1", {
      url: "https://hooks.example.com/events",
      enabled: true,
    });

    expect(insertMock).toHaveBeenCalledTimes(1);
    expect(result.generatedSecret).toMatch(/^whsec_[0-9a-f]{48}$/);
    expect(result.config.webhook).toEqual({
      url: "https://hooks.example.com/events",
      secret: result.generatedSecret,
      enabled: true,
    });
  });

  it("disconnects an integration by storing null", async () => {
    findFirstMock.mockResolvedValue({
      dashboardLayout: {
        settings: {
          integrations: {
            notion: {
              token: "ntn_existing",
              parentPageId: "01234567-89ab-cdef-0123-456789abcdef",
            },
          },
        },
      },
    });

    const config = await saveNotionIntegration("user-1", { disconnect: true });
    expect(config.notion).toBeNull();
    expect(updateSetMock).toHaveBeenCalledWith({
      dashboardLayout: expect.objectContaining({
        settings: expect.objectContaining({
          integrations: expect.objectContaining({ notion: null }),
        }),
      }),
    });
  });
});
