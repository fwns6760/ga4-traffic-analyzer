#!/usr/bin/env node
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadProjectEnv } from "../lib/env.js";

loadProjectEnv();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDirectory = path.resolve(__dirname, "../..");
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? "127.0.0.1";

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function resolveRequestPath(requestPathname) {
  if (requestPathname === "/") {
    return path.join(rootDirectory, "src/app/index.html");
  }

  return path.join(rootDirectory, requestPathname);
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
    const requestedPath = resolveRequestPath(decodeURIComponent(url.pathname));

    if (!requestedPath.startsWith(rootDirectory)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const fileStats = await stat(requestedPath);
    const filePath = fileStats.isDirectory()
      ? path.join(requestedPath, "index.html")
      : requestedPath;
    const extension = path.extname(filePath);

    response.writeHead(200, {
      "Content-Type": contentTypes[extension] ?? "text/plain; charset=utf-8",
    });

    createReadStream(filePath).pipe(response);
  } catch (error) {
    response.writeHead(404);
    response.end("Not found");
  }
});

server.listen(port, host, () => {
  process.stdout.write(`Serving GA4 Traffic Analyzer at http://${host}:${port}\n`);
});
