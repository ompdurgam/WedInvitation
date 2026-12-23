/**
 * Session cookie name, shared by the proxy and the session code.
 * In production the __Host- prefix makes browsers refuse the cookie unless it is Secure,
 * host-only and path=/, so a subdomain or plain-http page can never set or overwrite it.
 */
export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-wi_session" : "wi_session";
