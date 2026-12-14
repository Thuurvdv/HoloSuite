import { createReadStream, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../docs/", import.meta.url));
const port = Number(process.argv[2] || 8080);
const config = readFileSync(join(root, "_config.yml"), "utf8");
const excluded = [...config.matchAll(/^\s+- ([^\r\n]+)$/gm)].map(([, path]) => path);
const contentTypes = {
  ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".vtt": "text/vtt",
  ".mp4": "video/mp4", ".webm": "video/webm"
};

const server = createServer((request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    const path = decodeURIComponent(url.pathname).slice(1);
    const segments = path.split("/");
    if (path.includes("\\") || path.includes(":") || segments.some(segment => segment.startsWith(".") || segment.startsWith("_"))
      || excluded.some(item => path === item || path.startsWith(`${item}/`))) {
      response.writeHead(404).end("Not found");
      return;
    }
    let file = join(root, path);
    if (relative(root, file).startsWith("..")) throw new Error("Outside preview");
    if (statSync(file).isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        response.writeHead(308, { Location: url.pathname + "/" + url.search }).end();
        return;
      }
      file = join(file, "index.html");
    }
    const size = statSync(file).size;
    const type = contentTypes[extname(file)] || "application/octet-stream";
    response.writeHead(200, { "Content-Type": type, "Content-Length": size });
    if (request.method === "HEAD") response.end();
    else createReadStream(file).on("error", () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => console.log(`HoloSuite preview at http://127.0.0.1:${server.address().port}/`));
