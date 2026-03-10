#!/usr/bin/env node
import { loadProjectEnv } from "../lib/env.js";
import { isHelpRequested, parseArgs } from "./shared.js";
import { runJobProfile } from "../jobs/runner.js";

loadProjectEnv();

try {
  const args = parseArgs(process.argv.slice(2));

  if (isHelpRequested(args)) {
    process.stdout.write(`Run a configured diagnosis or weekly-summary job profile.

Usage:
  npm run run-job -- --job <path> [options]

Options:
  --job <path>                Job profile JSON file.
  --root-output <path>        Root directory for timestamped runs.
  --source <mock|ga4>         Override the profile data source.
  --comparison <window>       Override the profile comparison window.
  --start <YYYY-MM-DD>        Override the resolved start date.
  --end <YYYY-MM-DD>          Override the resolved end date.
  --metrics <csv>             Override the metric subset.
  --now <ISO-8601>            Override current time for reproducible runs.
  --help, -h                  Show this help text.

Examples:
  npm run run-job -- --job config/jobs/daily-traffic-drop.json
  npm run run-job -- --job config/jobs/weekly-summary.json --source ga4 --root-output output/runs
`);
    process.exit(0);
  }

  if (!args.job) {
    throw new Error("Missing required --job argument.");
  }

  const now = args.now ? new Date(args.now) : new Date();
  if (Number.isNaN(now.getTime())) {
    throw new Error("--now must be a valid ISO-8601 date/time.");
  }

  const result = await runJobProfile({
    profilePath: args.job,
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

  process.stdout.write(`Wrote job outputs to ${result.outputDir}\n`);
  process.stdout.write(`Manifest: ${result.manifestPath}\n`);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
