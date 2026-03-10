const SENSITIVE_PATTERNS = [
  "email",
  "user_id",
  "userid",
  "search_query",
  "searchquery",
  "search term",
  "query",
  "phone"
];

export const assertNoSensitiveFields = (value, trail = []) => {
  if (value === null || value === undefined) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertNoSensitiveFields(entry, [...trail, `[${index}]`]));
    return;
  }

  if (typeof value !== "object") {
    return;
  }

  Object.entries(value).forEach(([key, entry]) => {
    const normalized = key.toLowerCase();
    if (SENSITIVE_PATTERNS.some((pattern) => normalized.includes(pattern))) {
      throw new Error(`Sensitive field detected at ${[...trail, key].join(".")}`);
    }

    assertNoSensitiveFields(entry, [...trail, key]);
  });
};
