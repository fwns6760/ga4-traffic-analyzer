#!/usr/bin/env bash
set -euo pipefail

mkdir -p output

node src/cli/diagnose.js --format markdown --output output/traffic-drop-diagnosis.md "$@"
node src/cli/diagnose.js --format slack --output output/traffic-drop-diagnosis.txt "$@"
node src/cli/diagnose.js --format csv --output output/traffic-drop-diagnosis.csv "$@"
node src/cli/diagnose.js --format json --output output/traffic-drop-diagnosis.json "$@"

printf 'Wrote diagnosis outputs to output/\n'
