export const SOURCE_URL = "https://tbkzbypuxrgqwpledwuk.supabase.co";
export const SOURCE_KEY = "sb_publishable_L0SBuwAZcRRah4vFoeEzbg_PryMDaJ0";

export type SourceSession = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
  token_type?: string;
  user?: unknown;
};

let cachedSession: SourceSession | null = null;

function sessionIsFresh(session: SourceSession | null) {
  if (!session) return false;
  const expiresAt = session.expires_at ?? Math.floor(Date.now() / 1000) + (session.expires_in ?? 0);
  return expiresAt * 1000 > Date.now() + 60_000;
}

export async function getSourceSession() {
  if (sessionIsFresh(cachedSession)) return cachedSession as SourceSession;

  const email = process.env.BARDAHL_SOURCE_EMAIL;
  const password = process.env.BARDAHL_SOURCE_PASSWORD;
  if (!email || !password) throw new Error("Source credentials are not configured");

  const response = await fetch(`${SOURCE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: SOURCE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Source authentication failed");
  cachedSession = await response.json() as SourceSession;
  return cachedSession;
}
