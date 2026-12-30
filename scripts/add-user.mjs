// Adds a team member to .env.local, or changes their password.
//   npm run add-user              saves to .env.local
//   npm run add-user -- --print   prints the entry and saves nothing
import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { hashPassword } from "../src/lib/password.ts";
import { normalizeEmail, parseTeamUsers } from "../src/lib/team-users.ts";

const ENV_FILE = fileURLToPath(new URL("../.env.local", import.meta.url));
const MIN_PASSWORD = 12;

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stderr.write(chunk);
    done();
  },
});
const terminal = createInterface({
  input: process.stdin,
  output,
  terminal: process.stdin.isTTY,
});
terminal.on("SIGINT", () => fail("Cancelled. Nothing was saved."));
const lines = terminal[Symbol.asyncIterator]();

function fail(message) {
  process.stderr.write(`\n${message}\n`);
  process.exit(1);
}

async function ask(question, { hide = false } = {}) {
  process.stderr.write(question);
  hidden = hide;
  const { value, done } = await lines.next();
  hidden = false;
  if (hide) process.stderr.write("\n");
  if (done) fail("Cancelled. Nothing was saved.");
  return value;
}

const email = normalizeEmail(await ask("Email: "));
if (!/^[^\s@,=]+@[^\s@,=]+$/.test(email)) fail("That is not a valid email address.");

const password = await ask(`Password (${MIN_PASSWORD}+ characters, hidden): `, { hide: true });
if (password.length < MIN_PASSWORD) fail(`Use at least ${MIN_PASSWORD} characters.`);
if (password !== (await ask("Repeat password: ", { hide: true }))) {
  fail("The passwords do not match.");
}
terminal.close();

const hash = await hashPassword(password);

if (process.argv.includes("--print")) {
  console.log(`${email}=${hash}`);
} else {
  const current = existsSync(ENV_FILE)
    ? readFileSync(ENV_FILE, "utf8")
    : `AUTH_SECRET=${randomBytes(32).toString("base64url")}\n`;
  const users = parseTeamUsers(parseEnv(current).TEAM_USERS);
  const isNew = !users.has(email);
  users.set(email, hash);

  const line = `TEAM_USERS=${[...users].map((user) => user.join("=")).join(",")}`;
  const existing = /^TEAM_USERS=.*$/m;
  const updated = existing.test(current)
    ? current.replace(existing, () => line)
    : `${current.trimEnd()}\n${line}\n`;

  // Write then rename, so an interrupted save can't leave a half-written file.
  writeFileSync(`${ENV_FILE}.tmp`, updated, { mode: 0o600 });
  renameSync(`${ENV_FILE}.tmp`, ENV_FILE);
  chmodSync(ENV_FILE, 0o600);
  console.log(`${isNew ? "Added" : "Changed the password for"} ${email}. Restart the app to apply it.`);
}
