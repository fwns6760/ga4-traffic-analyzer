#!/usr/bin/env bash
set -euo pipefail

node src/cli/run-batch.js --batch config/batches/scheduled-default.json "$@"

printf 'Wrote scheduled job outputs under output/runs/\n'
