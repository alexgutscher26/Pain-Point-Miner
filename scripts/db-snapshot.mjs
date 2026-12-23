#!/usr/bin/env node
/**
 * Pre-launch PostgreSQL snapshot with pg_dump (custom format) and pg_restore
 * verification. The connection string is never printed or written to disk.
 *
 * Usage:
 *   bun run db:snapshot -- --dry-run
 *   bun run db:snapshot -- --out backups
 *
 * Env:
 *   DATABASE_URL     PostgreSQL connection string (also read from .env)
 *   PG_DUMP_BIN      Optional override for pg_dump binary
 *   PG_RESTORE_BIN   Optional override for pg_restore binary
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!existsSync(envPath)) return;
  const contents = readFileSync(envPath, "utf8");
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    if (process.env[key] !== undefined) continue;
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

function parseArgs(argv) {
  const args = { dryRun: false, outDir: "backups", help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      args.dryRun = true;
    } else if (arg === "--help" || arg === "-h") {
      args.help = true;
    } else if (arg === "--out") {
      const next = argv[i + 1];
      if (!next) throw new Error("--out requires a directory path");
      args.outDir = next;
      i += 1;
    } else if (arg.startsWith("--out=")) {
      args.outDir = arg.slice("--out=".length);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
}

function redactDatabaseUrl(databaseUrl) {
  try {
    const url = new URL(databaseUrl);
    const auth = url.username || url.password ? "***@" : "";
    return `${url.protocol}//${auth}${url.host}${url.pathname}`;
  } catch {
    return "postgresql://***";
  }
}

function redact(value) {
  if (!value) return value;
  return String(value).replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, (match) =>
    redactDatabaseUrl(match),
  );
}

function checkBinary(bin, versionArg = "--version") {
  const result = spawnSync(bin, [versionArg], {
    encoding: "utf8",
    shell: false,
  });
  if (result.error || result.status !== 0) {
    return { available: false, version: null };
  }
  return {
    available: true,
    version: (result.stdout || result.stderr || "").trim().split(/\r?\n/)[0],
  };
}

function timestamp() {
  return new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
}

function main() {
  loadDotEnv();
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    console.log(
      [
        "Pre-launch PostgreSQL snapshot",
        "",
        "Options:",
        "  --dry-run        Show the plan and tool readiness without dumping",
        "  --out <dir>      Output directory (default: backups)",
        "  --help           Show this help",
        "",
        "Requires DATABASE_URL and pg_dump/pg_restore on PATH (or PG_DUMP_BIN/PG_RESTORE_BIN).",
      ].join("\n"),
    );
    return;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  const pgDumpBin = process.env.PG_DUMP_BIN || "pg_dump";
  const pgRestoreBin = process.env.PG_RESTORE_BIN || "pg_restore";
  const pgDump = checkBinary(pgDumpBin);
  const pgRestore = checkBinary(pgRestoreBin);

  const outDir = path.resolve(process.cwd(), args.outDir);
  const fileName = `threddiq-prelaunch-${timestamp()}.dump`;
  const outputPath = path.join(outDir, fileName);
  const checksumPath = `${outputPath}.sha256`;

  const plan = {
    mode: args.dryRun ? "dry-run" : "snapshot",
    database: databaseUrl ? redactDatabaseUrl(databaseUrl) : "(missing)",
    output: path.relative(process.cwd(), outputPath) || outputPath,
    checksum: path.relative(process.cwd(), checksumPath) || checksumPath,
    pg_dump: pgDump,
    pg_restore: pgRestore,
  };

  console.log(JSON.stringify(plan, null, 2));

  if (args.dryRun) {
    const missing = [];
    if (!databaseUrl) missing.push("DATABASE_URL");
    if (!pgDump.available) missing.push(`${pgDumpBin} (PostgreSQL client tools)`);
    if (!pgRestore.available)
      missing.push(`${pgRestoreBin} (PostgreSQL client tools)`);
    if (missing.length > 0) {
      console.log(`Dry run: not ready. Missing: ${missing.join(", ")}`);
      console.log(
        "Install PostgreSQL client tools and set DATABASE_URL before taking the real snapshot.",
      );
    } else {
      console.log("Dry run: ready to take a pre-launch snapshot.");
    }
    return;
  }

  if (!databaseUrl) {
    console.error(
      "ERROR: DATABASE_URL is not set. Export it or add it to .env, then run again.",
    );
    process.exitCode = 1;
    return;
  }
  if (!pgDump.available || !pgRestore.available) {
    console.error(
      `ERROR: ${!pgDump.available ? pgDumpBin : pgRestoreBin} was not found or failed to run. Install PostgreSQL client tools (for example: brew install libpq / apt-get install postgresql-client) and set DATABASE_URL.`,
    );
    process.exitCode = 1;
    return;
  }

  mkdirSync(outDir, { recursive: true });

  console.log("Running pg_dump (custom format, schema + data)...");
  const dump = spawnSync(
    pgDumpBin,
    [
      "--format=custom",
      "--no-owner",
      "--no-privileges",
      "--dbname",
      databaseUrl,
      "--file",
      outputPath,
    ],
    {
      encoding: "utf8",
      env: { ...process.env, PGCONNECT_TIMEOUT: process.env.PGCONNECT_TIMEOUT ?? "20" },
      maxBuffer: 16 * 1024 * 1024,
    },
  );

  if (dump.error || dump.status !== 0) {
    if (existsSync(outputPath)) rmSync(outputPath, { force: true });
    console.error("ERROR: pg_dump failed.");
    if (dump.error) console.error(redact(dump.error.message));
    if (dump.stderr) console.error(redact(dump.stderr).trim());
    process.exitCode = 1;
    return;
  }

  console.log("Verifying archive with pg_restore --list...");
  const verify = spawnSync(pgRestoreBin, ["--list", outputPath], {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (verify.error || verify.status !== 0) {
    console.error(
      "ERROR: pg_restore could not read the dump. Keep the file out of git and retry the snapshot.",
    );
    if (verify.error) console.error(redact(verify.error.message));
    if (verify.stderr) console.error(redact(verify.stderr).trim());
    process.exitCode = 1;
    return;
  }

  const entries = (verify.stdout || "")
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith(";")).length;
  const sizeBytes = statSync(outputPath).size;
  const sha256 = createHash("sha256")
    .update(readFileSync(outputPath))
    .digest("hex");
  writeFileSync(checksumPath, `${sha256}  ${fileName}\n`, "utf8");

  console.log("Snapshot complete and verified.");
  console.log(
    JSON.stringify(
      {
        file: path.relative(process.cwd(), outputPath) || outputPath,
        checksumFile: path.relative(process.cwd(), checksumPath) || checksumPath,
        sizeBytes,
        sha256,
        archiveEntries: entries,
        verifiedWith: `${pgRestoreBin} --list`,
      },
      null,
      2,
    ),
  );
  console.log(
    "Store the .dump and .sha256 files in encrypted storage outside git. backups/ is gitignored.",
  );
}

try {
  main();
} catch (error) {
  console.error(
    `ERROR: ${error instanceof Error ? redact(error.message) : "Unexpected snapshot error"}`,
  );
  process.exitCode = 1;
}
