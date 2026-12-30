import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Stored as scrypt:<N>-<r>-<p>:<salt>:<hash>, with salt and hash in base64url.
// No "$" on purpose: Next.js expands "$" in env files, which corrupts bcrypt hashes.
const N = 32768;
const R = 8;
const P = 3;
const SALT_BYTES = 16;
const KEY_BYTES = 32;

const FORMAT = /^scrypt:(\d+)-(\d+)-(\d+):([\w-]{22}):([\w-]{43})$/;

function derive(password: string, salt: Buffer, n: number, r: number, p: number) {
  return new Promise<Buffer>((resolve, reject) => {
    const options = { N: n, r, p, maxmem: 256 * n * r };
    scrypt(password, salt, KEY_BYTES, options, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

export function isPasswordHash(value: string) {
  return FORMAT.test(value);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(SALT_BYTES);
  const key = await derive(password, salt, N, R, P);
  return `scrypt:${N}-${R}-${P}:${salt.toString("base64url")}:${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const match = FORMAT.exec(stored);
  if (!match) return false;
  const [, n, r, p, salt, hash] = match;
  try {
    const key = await derive(password, Buffer.from(salt, "base64url"), +n, +r, +p);
    return timingSafeEqual(key, Buffer.from(hash, "base64url"));
  } catch {
    return false; // scrypt rejects invalid settings
  }
}

/** Matches no password, but costs the same to check as a real hash. */
export const DUMMY_HASH = `scrypt:${N}-${R}-${P}:${"A".repeat(22)}:${"A".repeat(43)}`;
