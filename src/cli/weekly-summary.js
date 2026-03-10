#!/usr/bin/env node
import { loadProjectEnv } from "../lib/env.js";
import {
  formatJson,
  formatWeeklyMarkdownSummary,
  formatWeeklySlackSummary,
} from "../reporting/formatters.js";
import {
  buildReportFromArgs,
  emitOutput,
  formatCliHelp,
  isHelpRequested,
  parseArgs,
  resolveFormat,
} from "./shared.js";

const allowedFormats = ["markdown", "slack", "json"];

loadProjectEnv();

try {
  const parsedArgs = parseArgs(process.argv.slice(2));
  if (isHelpRequested(parsedArgs)) {
    process.stdout.write(formatCliHelp({
      command: "npm run weekly-summary --",
      summary: "Generate a GA4 weekly summary report.",
      defaultComparisonWindow: "week_over_week",
      formats: allowedFormats,
    }));
    process.exit(0);
  }

  const { args, report } = await buildReportFromArgs(process.argv.slice(2), {
    defaultComparisonWindow: "week_over_week",
  });
  const format = resolveFormat(args.format, allowedFormats, "markdown");

  const output = {
    markdown: formatWeeklyMarkdownSummary,
    slack: formatWeeklySlackSummary,
    json: formatJson,
  }[format](report);

  await emitOutput(output, args.output);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
