import { hasValidSession } from "../auth-config";
import { getSourceSession, SOURCE_KEY, SOURCE_URL, type SourceSession } from "../source-bridge";

const ORIGINAL_URL = "https://bardahl-uka.github.io/index.html";

function bridgeScript(session: SourceSession, siteOrigin: string) {
  return `<style id="bardahl-bridge-loading">body{visibility:hidden}</style>
<script type="module">
  const reveal = () => document.getElementById("bardahl-bridge-loading")?.remove();
  const localLogout = async () => {
    await fetch(${JSON.stringify(`${siteOrigin}/api/logout`)}, { method: "POST" }).catch(() => undefined);
    location.replace(${JSON.stringify(`${siteOrigin}/`)});
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("#headerLogoutBtn") : null;
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    void localLogout();
  }, true);

  try {
    const session = ${JSON.stringify({ access_token: session.access_token, refresh_token: session.refresh_token })};
    const source = window.supabase.createClient(${JSON.stringify(SOURCE_URL)}, ${JSON.stringify(SOURCE_KEY)}, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
    const { error } = await source.auth.setSession(session);
    if (error) throw error;

    await new Promise((resolve, reject) => {
      const bundle = document.createElement("script");
      bundle.src = ${JSON.stringify(`${siteOrigin}/api/source-bundle`)};
      bundle.async = false;
      bundle.onload = resolve;
      bundle.onerror = () => reject(new Error("Не удалось загрузить интерфейс BARDAHL"));
      document.head.appendChild(bundle);
    });

    const app = document.getElementById("app");
    if (app && !app.classList.contains("hidden")) reveal();
    else if (app) {
      const observer = new MutationObserver(() => {
        if (!app.classList.contains("hidden")) {
          reveal();
          observer.disconnect();
        }
      });
      observer.observe(app, { attributes: true, attributeFilter: ["class"] });
      setTimeout(reveal, 8000);
    } else reveal();
  } catch (error) {
    reveal();
    const notice = document.getElementById("notice");
    if (notice) {
      notice.textContent = error instanceof Error ? error.message : "Ошибка подключения";
      notice.classList.remove("hidden");
    }
  }
</script>`;
}

export async function GET(request: Request) {
  if (!hasValidSession(request)) {
    return Response.redirect(new URL("/", request.url), 302);
  }

  const response = await fetch(ORIGINAL_URL, { cache: "no-store" });
  if (!response.ok) {
    return new Response("Оригинальный интерфейс временно недоступен", { status: 502 });
  }

  let html = await response.text();
  let sourceSession: SourceSession;
  try {
    sourceSession = await getSourceSession();
  } catch {
    return new Response("Не удалось подключиться к данным BARDAHL", { status: 502 });
  }
  html = html.replace("<head>", `<head><base href="https://bardahl-uka.github.io/">`);
  const siteOrigin = new URL(request.url).origin;
  html = html.replace(/<script\s+src=["']js\/bundle\.min\.js["']><\/script>/i, bridgeScript(sourceSession, siteOrigin));

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, private",
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}
