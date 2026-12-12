import { hasValidSession } from "../../auth-config";

export async function GET(request: Request) {
  return Response.json(
    { authenticated: hasValidSession(request) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
