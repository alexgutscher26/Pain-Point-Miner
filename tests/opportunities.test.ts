import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Opportunities } from "@/components/landing/Opportunities";

const removedFakeEvidence = [
  "Marcus Vance",
  "Dan Miller",
  "Elena Rostova",
  "Alex Rivera",
  "Devon Bailey",
  "Maya Patel",
  "u/marcus_vance",
  "u/dan_sales_ops",
  "u/elena_ops",
  "@alex_rivera",
  "@devon_saas",
  "@maya_outreach",
  "upvotes",
  "comments",
  "likes",
  "reposts",
  "3 hours ago",
  "5 hours ago",
  "1 day ago",
  "Real buyers asking for solutions right now",
  "See live quotes",
];

describe("landing Opportunities examples", () => {
  it.each([
    ["reddit", "Example Reddit post"],
    ["x", "Example X post"],
  ] as const)(
    "labels every %s card as an illustrative example",
    (tab, sourceLabel) => {
      const html = renderToStaticMarkup(
        createElement<{ initialTab?: "reddit" | "x" }>(Opportunities, {
          initialTab: tab,
        }),
      );

      expect(html).toContain("Illustrative example");
      expect(html).toContain("not real posts, people, or customers");
      expect(
        html.match(/Illustrative example/g)?.length,
      ).toBeGreaterThanOrEqual(4);
      expect(html.match(/Example Reddit post|Example X post/g)).toHaveLength(3);
      expect(html).toContain(sourceLabel);
      expect(html.match(/Example: /g)).toHaveLength(3);
      expect(html).toContain("See the buyer signals ThreddIQ looks for");
      expect(html).toContain("Reddit examples");
      expect(html).toContain("X examples");
    },
  );

  it("removes invented people, handles, timestamps, and engagement counts", () => {
    const html = renderToStaticMarkup(createElement(Opportunities));
    const source = readFileSync("components/landing/Opportunities.tsx", "utf8");

    for (const text of removedFakeEvidence) {
      expect(html).not.toContain(text);
      expect(source).not.toContain(text);
    }
  });
});
