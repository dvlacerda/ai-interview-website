// Runs the website on your own computer: node dev-server.js
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { POST } from "./api/interview.js";

const files = { "/": ["index.html", "text/html"], "/app.js": ["app.js", "text/javascript"], "/style.css": ["style.css", "text/css"] };
const port = process.env.PORT || 3000;

createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/interview") {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const answer = await POST(new Request("http://localhost/api/interview", { method: "POST", body: Buffer.concat(chunks) }));
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    return res.end(await answer.text());
  }
  const file = files[req.url];
  if (!file) return res.writeHead(404).end("Not found");
  res.writeHead(200, { "Content-Type": `${file[1]}; charset=utf-8` });
  res.end(await readFile(new URL(file[0], import.meta.url)));
}).listen(port, () => console.log(`Open http://localhost:${port}`));
