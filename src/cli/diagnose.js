#!/usr/bin/env node
import { loadProjectEnv } from "../lib/env.js";
import {
  formatCsv,
  formatJson,
  formatMarkdownReport,
  formatSlackReport,
} from "../reporting/formatters.js";
import {
  buildReportFromArgs,
  emitOutput,
  formatCliHelp,
  isHelpRequested,
  parseArgs,
  resolveFormat,
} from "./shared.js";

const allowedFormats = ["markdown", "slack", "csv", "json"];

loadProjectEnv();

try {
  const parsedArgs = parseArgs(process.argv.slice(2));
  if (isHelpRequested(parsedArgs)) {
    process.stdout.write(formatCliHelp({
      command: "npm run diagnose --",
      summary: "Generate a GA4 traffic drop diagnosis report.",
      defaultComparisonWindow: "day_over_day",
      formats: allowedFormats,
    }));
    process.exit(0);
  }

  const { args, report } = await buildReportFromArgs(process.argv.slice(2), {
    defaultComparisonWindow: "day_over_day",
  });
  const format = resolveFormat(args.format, allowedFormats, "markdown");

  const output = {
    markdown: formatMarkdownReport,
    slack: formatSlackReport,
    csv: formatCsv,
    json: formatJson,
  }[format](report);

  await emitOutput(output, args.output);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
