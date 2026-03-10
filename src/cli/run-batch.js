#!/usr/bin/env node
import { loadProjectEnv } from "../lib/env.js";
import { isHelpRequested, parseArgs } from "./shared.js";
import { runJobBatch } from "../jobs/batch-runner.js";

loadProjectEnv();

try {
  const args = parseArgs(process.argv.slice(2));

  if (isHelpRequested(args)) {
    process.stdout.write(`Run a batch of job profiles and write a batch manifest.

Usage:
  npm run run-batch -- --batch <path> [options]

Options:
  --batch <path>              Batch profile JSON file.
  --root-output <path>        Root directory for batch output.
  --source <mock|ga4>         Override the profile data source.
  --comparison <window>       Override the comparison window.
  --start <YYYY-MM-DD>        Override the resolved start date.
  --end <YYYY-MM-DD>          Override the resolved end date.
  --metrics <csv>             Override the metric subset.
  --now <ISO-8601>            Override current time for reproducible runs.
  --help, -h                  Show this help text.

Examples:
  npm run run-batch -- --batch config/batches/scheduled-default.json
  npm run run-batch -- --batch config/batches/scheduled-default.json --source ga4
`);
    process.exit(0);
  }

  if (!args.batch) {
    throw new Error("Missing required --batch argument.");
  }

  const now = args.now ? new Date(args.now) : new Date();
  if (Number.isNaN(now.getTime())) {
    throw new Error("--now must be a valid ISO-8601 date/time.");
  }

  const result = await runJobBatch({
    batchProfilePath: args.batch,
    rootOutputDir: args["root-output"] ?? "output/runs",
    now,
    overrides: {
      source: args.source,
      comparison: args.comparison ?? args.window,
      start: args.start,
      end: args.end,
      metrics: args.metrics,
    },
  });

  process.stdout.write(`Wrote batch outputs to ${result.outputDir}\n`);
  process.stdout.write(`Batch manifest: ${result.batchManifestPath}\n`);
  process.stdout.write(`Latest index: ${result.latestIndexPath}\n`);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
