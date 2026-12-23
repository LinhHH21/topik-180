/**
 * Web Push endpoints must belong to a browser push service. Anything else (internal IPs,
 * arbitrary hosts/ports) would turn the server into an SSRF probe.
 * Keep in sync with the CHECK constraint in supabase/migrations/004_security_limits.sql.
 */
export const MAX_PUSH_ENDPOINT_LENGTH = 1024;

const EXACT_HOSTS = new Set(["fcm.googleapis.com", "web.push.apple.com"]);
const HOST_SUFFIXES = [".push.services.mozilla.com", ".notify.windows.com"];

export function isAllowedPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > MAX_PUSH_ENDPOINT_LENGTH) return false;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.port !== "" || url.username || url.password) return false;
  // Reject explicit ":443" too, so the DB regex (host followed directly by "/") stays equivalent.
  if (!endpoint.toLowerCase().startsWith("https://" + url.hostname + "/")) return false;
  const host = url.hostname;
  return EXACT_HOSTS.has(host) || HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
}
