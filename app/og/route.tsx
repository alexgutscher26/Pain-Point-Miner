import { renderOgImage } from "@/lib/og-image";

export const runtime = "edge";

export async function GET(req: Request) {
  return renderOgImage(req);
}
