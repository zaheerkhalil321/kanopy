import assert from "node:assert/strict";
import { test } from "node:test";
import { DUMMY_HASH, hashPassword, isPasswordHash, verifyPassword } from "../src/lib/password.ts";
import { checkLogin, isTeamMember, parseTeamUsers } from "../src/lib/team-users.ts";

const password = "  Correct Horse 1 ";
const hash = await hashPassword(password);
const team = `ana@example.com=${hash}`;

test("a password only matches its own hash", async () => {
  assert.equal(await verifyPassword(password, hash), true);
  assert.equal(await verifyPassword("wrong", hash), false);
  assert.equal(await verifyPassword(password.trim(), hash), false);
  assert.equal(await verifyPassword(password.toLowerCase(), hash), false);
});

test("the same password gets a different salt each time", async () => {
  assert.notEqual(await hashPassword(password), hash);
});

test("hashes are safe in an env file and never contain the password", () => {
  assert.match(hash, /^[\w:-]+$/);
  assert.equal(hash.includes("Correct"), false);
});

test("the dummy hash is well formed", () => assert.equal(isPasswordHash(DUMMY_HASH), true));

test("invalid scrypt settings are rejected, not thrown", async () => {
  assert.equal(await verifyPassword(password, hash.replace("32768", "3")), false);
});

test("nobody gets in when the team list is empty, missing or malformed", async () => {
  for (const raw of [
    "",
    " ",
    ",",
    "ana@example.com",
    "ana@example.com=",
    `ana@example.com=${password}`,
    `=${hash}`,
    hash,
  ]) {
    assert.equal(parseTeamUsers(raw).size, 0, raw);
    assert.equal(await checkLogin("ana@example.com", password, raw), null, raw);
  }
  assert.equal(parseTeamUsers(undefined).size, 0);
});

test("one bad entry does not block the good ones", () => {
  assert.deepEqual([...parseTeamUsers(`bad,${team},x@example.com=nope`).keys()], ["ana@example.com"]);
});

test("spaces and capitals in emails are ignored on both sides", async () => {
  assert.equal(await checkLogin("  ANA@Example.com ", password, team), "ana@example.com");
  assert.equal(
    await checkLogin("ana@example.com", password, `  Ana@EXAMPLE.com = ${hash} `),
    "ana@example.com",
  );
});

test("wrong passwords, unlisted emails and missing values are rejected", async () => {
  assert.equal(await checkLogin("ana@example.com", "wrong", team), null);
  assert.equal(await checkLogin("ben@example.com", password, team), null);
  assert.equal(await checkLogin(undefined, undefined, team), null);
});

test("sessions are valid only while the email is listed", () => {
  assert.equal(isTeamMember("ana@example.com", team), true);
  assert.equal(isTeamMember(" Ana@example.com", team), true);
  assert.equal(isTeamMember("ana@example.com", `ben@example.com=${hash}`), false);
  assert.equal(isTeamMember("ana@example.com", ""), false);
  assert.equal(isTeamMember(undefined, team), false);
});
