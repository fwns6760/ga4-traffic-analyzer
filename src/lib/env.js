import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const DEFAULT_ENV_PATH = path.join(PROJECT_ROOT, ".env");

function normalizeQuotedValue(value) {
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1)
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\t/g, "\t")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }

  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1);
  }

  return value.trim();
}

export function parseEnvFile(contents) {
  const parsed = {};

  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const match = rawLine.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    parsed[key] = normalizeQuotedValue(rawValue ?? "");
  }

  return parsed;
}

export function loadProjectEnv({ envFilePath = DEFAULT_ENV_PATH, env = process.env } = {}) {
  if (!existsSync(envFilePath)) {
    return {
      loaded: false,
      path: envFilePath,
      assignedKeys: [],
    };
  }

  const parsed = parseEnvFile(readFileSync(envFilePath, "utf8"));
  const assignedKeys = [];

  for (const [key, value] of Object.entries(parsed)) {
    if (env[key] !== undefined) {
      continue;
    }

    env[key] = value;
    assignedKeys.push(key);
  }

  return {
    loaded: true,
    path: envFilePath,
    assignedKeys,
  };
}
