import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { apiError, apiJson } from "@/lib/api-error";
import { requireApiContext } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { apiKey } from "@/lib/db/schema";

const apiKeyParamsSchema = z.object({
  id: z.string().trim().min(1, "Invalid API key id").max(100),
});

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authContext = await requireApiContext(req);
  if (!authContext.ok) return authContext.response;

  const { correlationId, userId } = authContext.context;

  const parsedParams = apiKeyParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Invalid route parameters",
      parsedParams.error.flatten(),
      correlationId,
    );
  }

  try {
    const now = new Date();
    const revoked = await db
      .update(apiKey)
      .set({ revokedAt: now, updatedAt: now })
      .where(
        and(
          eq(apiKey.id, parsedParams.data.id),
          eq(apiKey.userId, userId),
          isNull(apiKey.revokedAt),
        ),
      )
      .returning({ id: apiKey.id, revokedAt: apiKey.revokedAt });

    if (revoked.length === 0) {
      return apiError(
        404,
        "NOT_FOUND",
        "API key not found",
        undefined,
        correlationId,
      );
    }

    return apiJson(
      {
        id: revoked[0].id,
        revoked: true,
        revokedAt: revoked[0].revokedAt?.toISOString() ?? now.toISOString(),
      },
      200,
      correlationId,
    );
  } catch (error) {
    console.error("Revoke API Key Error:", error);
    return apiError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Internal Server Error",
      undefined,
      correlationId,
    );
  }
}
