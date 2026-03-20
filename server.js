const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const DATA_FILE = path.join(ROOT_DIR, "data", "routes.json");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  });
  response.end(JSON.stringify(payload, null, 2));
}

function loadRoutesData() {
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

function getBusStatuses(routes) {
  return routes.map((route) => ({
    route_number: route.route_number,
    current_stop: route.live_data?.current_stop ?? null,
    crowd_level: route.live_data?.crowd_level ?? null,
    passengers: route.live_data?.passengers ?? null,
    seats_available: route.live_data?.seats_available ?? null,
  }));
}

function resolveStaticFile(requestPath) {
  const normalizedPath = requestPath === "/" ? "/index.html" : requestPath;
  const safeRelativePath = path.normalize(normalizedPath).replace(/^([/\\])+/, "");
  const absolutePath = path.join(ROOT_DIR, safeRelativePath);

  if (!absolutePath.startsWith(path.resolve(ROOT_DIR))) {
    return null;
  }

  return absolutePath;
}

function serveStaticFile(filePath, response) {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not Found");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      "Content-Type": contentTypes[extension] || "application/octet-stream",
    });
    response.end(data);
  });
}

const server = http.createServer((request, response) => {
  const parsedUrl = url.parse(request.url, true);
  const pathname = parsedUrl.pathname;

  if (request.method !== "GET") {
    sendJson(response, 405, { error: "Method Not Allowed" });
    return;
  }

  try {
    if (pathname === "/routes" || pathname === "/api/routes") {
      const data = loadRoutesData();
      sendJson(response, 200, data.routes || []);
      return;
    }

    if (pathname === "/bus-status" || pathname === "/api/bus-status") {
      const data = loadRoutesData();
      sendJson(response, 200, getBusStatuses(data.routes || []));
      return;
    }

    const staticFile = resolveStaticFile(pathname);
    if (!staticFile) {
      sendJson(response, 400, { error: "Invalid path" });
      return;
    }

    serveStaticFile(staticFile, response);
  } catch (error) {
    sendJson(response, 500, {
      error: "Server error",
      details: error.message,
    });
  }
});

server.listen(PORT, () => {
  console.log(`Tap2Go server running on http://localhost:${PORT}`);
});
