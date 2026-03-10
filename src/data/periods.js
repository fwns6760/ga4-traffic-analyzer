const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function toUtcDate(value) {
  return new Date(`${value}T00:00:00Z`);
}

export function toIsoDate(value) {
  return value.toISOString().slice(0, 10);
}

export function shiftDate(dateString, days) {
  const date = toUtcDate(dateString);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

export function shiftYear(dateString, years) {
  const date = toUtcDate(dateString);
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return toIsoDate(date);
}

export function diffDaysInclusive(startDate, endDate) {
  return Math.floor((toUtcDate(endDate) - toUtcDate(startDate)) / DAY_IN_MS) + 1;
}

function defaultCurrentPeriod(now = new Date()) {
  const end = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() - 1
  ));
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - 6);

  return {
    start: toIsoDate(start),
    end: toIsoDate(end),
  };
}

export function buildPeriods(request = {}, fallbackPeriods = null, now = new Date()) {
  let currentPeriod = fallbackPeriods?.current ?? defaultCurrentPeriod(now);

  if (request.startDate && request.endDate) {
    currentPeriod = {
      start: request.startDate,
      end: request.endDate,
    };
  }

  const spanInDays = diffDaysInclusive(currentPeriod.start, currentPeriod.end);

  return {
    current: currentPeriod,
    day_over_day: {
      start: shiftDate(currentPeriod.start, -spanInDays),
      end: shiftDate(currentPeriod.end, -spanInDays),
    },
    week_over_week: {
      start: shiftDate(currentPeriod.start, -7),
      end: shiftDate(currentPeriod.end, -7),
    },
    year_over_year: {
      start: shiftYear(currentPeriod.start, -1),
      end: shiftYear(currentPeriod.end, -1),
    },
  };
}
