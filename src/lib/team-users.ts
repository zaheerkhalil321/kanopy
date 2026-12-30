import { DUMMY_HASH, isPasswordHash, verifyPassword } from "./password.ts";

/** Emails are compared without surrounding spaces or capital letters. */
export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

/** Parses "email=hash,email=hash". Malformed entries are dropped, never trusted. */
export function parseTeamUsers(raw: string | undefined) {
  const users = new Map<string, string>();
  for (const entry of (raw ?? "").split(",")) {
    const separator = entry.indexOf("=");
    if (separator === -1) continue;
    const email = normalizeEmail(entry.slice(0, separator));
    const hash = entry.slice(separator + 1).trim();
    if (email.includes("@") && isPasswordHash(hash)) users.set(email, hash);
  }
  return users;
}

export function isTeamMember(
  email: string | null | undefined,
  raw = process.env.TEAM_USERS,
) {
  return !!email && parseTeamUsers(raw).has(normalizeEmail(email));
}

/** Returns the normalized email if the login is valid, otherwise null. */
export async function checkLogin(
  email: unknown,
  password: unknown,
  raw = process.env.TEAM_USERS,
) {
  if (typeof email !== "string" || typeof password !== "string") return null;
  const normalized = normalizeEmail(email);
  const hash = parseTeamUsers(raw).get(normalized);
  // Unknown emails still pay for a hash, so timing doesn't reveal who is listed.
  const valid = await verifyPassword(password, hash ?? DUMMY_HASH);
  return hash && valid ? normalized : null;
}
