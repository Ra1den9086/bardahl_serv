export const AUTH_USERNAME = "Raiden";
export const AUTH_PASSWORD = "9086";
export const AUTH_COOKIE = "bardahl_session";
export const AUTH_TOKEN = "bardahl-raiden-9086-session-v1-4ec05c58";

export function hasValidSession(request: Request) {
  const cookies = request.headers.get("cookie") ?? "";
  return cookies
    .split(";")
    .map((cookie) => cookie.trim())
    .some((cookie) => cookie === `${AUTH_COOKIE}=${AUTH_TOKEN}`);
}
