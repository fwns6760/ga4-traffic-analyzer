import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { getBrowserAppState } from "../src/lib/browser-data.js";

test("getBrowserAppState returns a browser-safe mock report", () => {
  const appState = getBrowserAppState("day_over_day");

  assert.equal(appState.report.meta.source, "mock");
  assert.equal(appState.report.comparisonWindow, "day_over_day");
  assert.equal(appState.comparisonWindows.length, 3);
  assert.equal(appState.report.summary.metrics.sessions.current > 0, true);
});

test("browser-data module does not depend on server-only data source code", async () => {
  const source = await readFile(new URL("../src/lib/browser-data.js", import.meta.url), "utf8");

  assert.equal(source.includes("../data/source.js"), false);
  assert.equal(source.includes("node:"), false);
});
