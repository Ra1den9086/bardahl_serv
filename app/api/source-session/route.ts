import { hasValidSession } from "../../auth-config";

const SOURCE_URL = "https://tbkzbypuxrgqwpledwuk.supabase.co";
const SOURCE_KEY = "sb_publishable_L0SBuwAZcRRah4vFoeEzbg_PryMDaJ0";

type SourceSession = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
};

let cachedSession: SourceSession | null = null;

function sessionIsFresh(session: SourceSession | null) {
  if (!session) return false;
  const expiresAt = session.expires_at ?? Math.floor(Date.now() / 1000) + (session.expires_in ?? 0);
  return expiresAt * 1000 > Date.now() + 60_000;
}

export async function GET(request: Request) {
  if (!hasValidSession(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!sessionIsFresh(cachedSession)) {
    const email = process.env.BARDAHL_SOURCE_EMAIL;
    const password = process.env.BARDAHL_SOURCE_PASSWORD;

    if (!email || !password) {
      return Response.json({ error: "Source credentials are not configured" }, { status: 503 });
    }

    const response = await fetch(`${SOURCE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: SOURCE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    if (!response.ok) {
      return Response.json({ error: "Source authentication failed" }, { status: 502 });
    }

    cachedSession = await response.json() as SourceSession;
  }

  return Response.json(
    {
      access_token: cachedSession.access_token,
      refresh_token: cachedSession.refresh_token,
    },
    { headers: { "Cache-Control": "no-store, private" } },
  );
}
