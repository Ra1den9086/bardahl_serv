import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

async function read(relativePath) {
  return readFile(new URL(relativePath, projectRoot), "utf8");
}

async function renderRoot() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("serves the BARDAHL login shell", async () => {
  const response = await renderRoot();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /BARDAHL/);
  assert.doesNotMatch(html, /Sign in with ChatGPT/i);
});

test("loads the source bundle as a classic script", async () => {
  const route = await read("app/original/route.ts");
  assert.match(route, /document\.createElement\("script"\)/);
  assert.match(route, /bundle\.async\s*=\s*false/);
  assert.match(route, /api\/source-bundle/);
  assert.match(route, /localStorage\.setItem\("sb-tbkzbypuxrgqwpledwuk-auth-token"/);
  assert.doesNotMatch(route, /await import\(/);
  assert.doesNotMatch(route, /createClient\(/);
});

test("keeps the copied application and source bundle behind local auth", async () => {
  const [pageRoute, bundleRoute, auth] = await Promise.all([
    read("app/original/route.ts"),
    read("app/api/source-bundle/route.ts"),
    read("app/auth-config.ts"),
  ]);
  assert.match(pageRoute, /hasValidSession\(request\)/);
  assert.match(bundleRoute, /hasValidSession\(request\)/);
  assert.match(auth, /AUTH_USERNAME\s*=\s*"Raiden"/);
  assert.match(auth, /AUTH_PASSWORD\s*=\s*"9086"/);
});
