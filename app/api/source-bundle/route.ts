import { hasValidSession } from "../../auth-config";

const BUNDLE_URL = "https://bardahl-uka.github.io/js/bundle.min.js";

export async function GET(request: Request) {
  if (!hasValidSession(request)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const response = await fetch(BUNDLE_URL, { cache: "no-store" });
  if (!response.ok) {
    return new Response("Source bundle unavailable", { status: 502 });
  }

  return new Response(await response.text(), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
