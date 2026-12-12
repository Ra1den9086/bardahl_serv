import { hasValidSession } from "../../auth-config";
import { getSourceSession } from "../../source-bridge";

export async function GET(request: Request) {
  if (!hasValidSession(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const session = await getSourceSession();
    return Response.json(
      {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      },
      { headers: { "Cache-Control": "no-store, private" } },
    );
  } catch {
    return Response.json({ error: "Source authentication failed" }, { status: 502 });
  }
}
