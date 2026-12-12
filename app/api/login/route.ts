import {
  AUTH_COOKIE,
  AUTH_PASSWORD,
  AUTH_TOKEN,
  AUTH_USERNAME,
} from "../../auth-config";

export async function POST(request: Request) {
  let credentials: { username?: string; password?: string };

  try {
    credentials = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  if (
    credentials.username !== AUTH_USERNAME ||
    credentials.password !== AUTH_PASSWORD
  ) {
    return Response.json({ ok: false }, { status: 401 });
  }

  return Response.json(
    { ok: true },
    {
      headers: {
        "Set-Cookie": `${AUTH_COOKIE}=${AUTH_TOKEN}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`,
      },
    },
  );
}
