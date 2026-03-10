#!/usr/bin/env bash
set -euo pipefail

mkdir -p output

node src/cli/weekly-summary.js --format markdown --output output/weekly-summary.md "$@"
node src/cli/weekly-summary.js --format slack --output output/weekly-summary.txt "$@"
node src/cli/weekly-summary.js --format json --output output/weekly-summary.json "$@"

printf 'Wrote weekly summary outputs to output/\n'
