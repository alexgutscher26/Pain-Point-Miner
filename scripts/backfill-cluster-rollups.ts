import { client, db } from "@/lib/db";
import { painPointCluster } from "@/lib/db/schema";
import { refreshClusterRollups } from "@/lib/clustering";

/**
 * Recomputes stored cluster rollups after changes to author dedupe or budget
 * classification. Existing rows keep their old source counts and spend
 * estimates until they are refreshed.
 *
 * Usage: bun run clusters:refresh
 *    or: npx tsx scripts/backfill-cluster-rollups.ts
 */
async function main() {
  const clusters = await db
    .select({ id: painPointCluster.id })
    .from(painPointCluster);

  let refreshed = 0;
  let failed = 0;

  for (const cluster of clusters) {
    try {
      await refreshClusterRollups(cluster.id);
      refreshed += 1;
    } catch (error) {
      failed += 1;
      console.error(`Failed to refresh cluster ${cluster.id}:`, error);
    }
  }

  console.log(
    `Refreshed ${refreshed} of ${clusters.length} cluster rollups${
      failed > 0 ? ` (${failed} failed)` : ""
    }.`,
  );
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
