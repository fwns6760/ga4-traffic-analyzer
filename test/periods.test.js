import test from "node:test";
import assert from "node:assert/strict";

import { buildPeriods, diffDaysInclusive } from "../src/data/periods.js";

test("buildPeriods resolves a reproducible default 7-day current window from now", () => {
  const periods = buildPeriods({}, null, new Date("2026-03-10T12:00:00Z"));

  assert.deepEqual(periods, {
    current: {
      start: "2026-03-03",
      end: "2026-03-09",
    },
    day_over_day: {
      start: "2026-02-24",
      end: "2026-03-02",
    },
    week_over_week: {
      start: "2026-02-24",
      end: "2026-03-02",
    },
    year_over_year: {
      start: "2025-03-03",
      end: "2025-03-09",
    },
  });
});

test("buildPeriods preserves fallback periods when explicit dates are absent", () => {
  const periods = buildPeriods(
    {},
    {
      current: {
        start: "2026-01-15",
        end: "2026-01-21",
      },
    },
    new Date("2026-03-10T12:00:00Z"),
  );

  assert.equal(periods.current.start, "2026-01-15");
  assert.equal(periods.current.end, "2026-01-21");
  assert.equal(periods.week_over_week.start, "2026-01-08");
  assert.equal(periods.week_over_week.end, "2026-01-14");
});

test("diffDaysInclusive counts leap-day spans correctly", () => {
  assert.equal(diffDaysInclusive("2024-02-27", "2024-03-01"), 4);
});
