import { hasValidSession } from "../auth-config";

const ORIGINAL_URL = "https://bardahl-uka.github.io/index.html";
const SOURCE_URL = "https://tbkzbypuxrgqwpledwuk.supabase.co";
const SOURCE_KEY = "sb_publishable_L0SBuwAZcRRah4vFoeEzbg_PryMDaJ0";

function bridgeScript() {
  return `<style id="bardahl-bridge-loading">body{visibility:hidden}</style>
<script type="module">
  const reveal = () => document.getElementById("bardahl-bridge-loading")?.remove();
  const localLogout = async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => undefined);
    location.replace("/");
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("#headerLogoutBtn") : null;
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    void localLogout();
  }, true);

  try {
    const response = await fetch("/api/source-session", { cache: "no-store" });
    if (response.status === 401) {
      location.replace("/");
      throw new Error("Local session expired");
    }
    if (!response.ok) throw new Error("Не удалось подключиться к данным BARDAHL");

    const session = await response.json();
    const source = window.supabase.createClient(${JSON.stringify(SOURCE_URL)}, ${JSON.stringify(SOURCE_KEY)}, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
    const { error } = await source.auth.setSession(session);
    if (error) throw error;

    await import("/api/source-bundle");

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
  html = html.replace("<head>", `<head><base href="https://bardahl-uka.github.io/">`);
  html = html.replace(/<script\s+src=["']js\/bundle\.min\.js["']><\/script>/i, bridgeScript());

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, private",
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}
