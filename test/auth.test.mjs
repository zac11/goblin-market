import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT, exportJWK, createLocalJWKSet } from "jose";
import { createWorker, verifyGoogleIdToken } from "../server/worker.mjs";
const origin = "https://goblin.example";
const env = {
  GOOGLE_CLIENT_ID: "123-test.apps.googleusercontent.com",
  SESSION_SECRET: "test-session-secret-at-least-thirty-two-characters",
};
const pair = await generateKeyPair("RS256");
const jwk = await exportJWK(pair.publicKey);
jwk.kid = "test-key";
const keys = createLocalJWKSet({ keys: [jwk] });
async function googleToken(
  claims = {},
  aud = env.GOOGLE_CLIENT_ID,
  iss = "https://accounts.google.com",
) {
  return new SignJWT({
    sub: "123",
    email: "adventurer@gmail.com",
    email_verified: true,
    name: "Ada",
    ...claims,
  })
    .setProtectedHeader({ alg: "RS256", kid: "test-key" })
    .setIssuer(iss)
    .setAudience(aud)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(pair.privateKey);
}
const app = createWorker(
  { "/index.html": { body: "<h1>Goblin Market</h1>", type: "text/html" } },
  { verifyGoogle: (token, aud) => verifyGoogleIdToken(token, aud, keys) },
);
async function challenge() {
  const r = await app.fetch(
    new Request(origin + "/api/auth/google/challenge"),
    env,
  );
  const body = await r.json();
  return {
    nonce: body.nonce,
    cookie: r.headers.get("set-cookie").split(";")[0],
  };
}
function login(token, cookie, from = origin) {
  return app.fetch(
    new Request(origin + "/api/auth/google", {
      method: "POST",
      headers: {
        Origin: from,
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: JSON.stringify({ credential: token }),
    }),
    env,
  );
}
test("Google JWT verification enforces the intended audience and issuer", async () => {
  const token = await googleToken();
  assert.equal(
    (await verifyGoogleIdToken(token, env.GOOGLE_CLIENT_ID, keys)).email,
    "adventurer@gmail.com",
  );
  await assert.rejects(
    verifyGoogleIdToken(
      await googleToken({}, "another-client"),
      env.GOOGLE_CLIENT_ID,
      keys,
    ),
  );
  await assert.rejects(
    verifyGoogleIdToken(
      await googleToken({}, env.GOOGLE_CLIENT_ID, "https://evil.example"),
      env.GOOGLE_CLIENT_ID,
      keys,
    ),
  );
});
test("valid nonce-bound Google sign-in creates an HTTP-only session and profile", async () => {
  const c = await challenge();
  const r = await login(await googleToken({ nonce: c.nonce }), c.cookie);
  assert.equal(r.status, 200);
  const set = r.headers.getSetCookie().find((s) => s.startsWith("gm_session="));
  assert.match(set, /HttpOnly; Secure; SameSite=Lax/);
  const sessionCookie = set.split(";")[0];
  const session = await app.fetch(
    new Request(origin + "/api/session", {
      headers: { Cookie: sessionCookie },
    }),
    env,
  );
  const data = await session.json();
  assert.equal(data.user.id, "google:123");
  assert.equal(data.user.email, "adventurer@gmail.com");
  assert.equal(data.googleConfigured, true);
  assert.equal(session.headers.get("cache-control"), "no-store");
});
test("unverified email, mismatched nonce, and cross-origin sign-in are rejected", async () => {
  const c = await challenge();
  assert.equal(
    (
      await login(
        await googleToken({ nonce: c.nonce, email_verified: false }),
        c.cookie,
      )
    ).status,
    401,
  );
  assert.equal(
    (await login(await googleToken({ nonce: "wrong" }), c.cookie)).status,
    401,
  );
  assert.equal(
    (
      await login(
        await googleToken({ nonce: c.nonce }),
        c.cookie,
        "https://evil.example",
      )
    ).status,
    403,
  );
});
test("forged and expired sessions cannot identify a user", async () => {
  for (const token of [
    "forged",
    await new SignJWT({ email: "x@gmail.com" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer("goblin-market")
      .setAudience(origin)
      .setSubject("google:123")
      .setExpirationTime("0s")
      .sign(new TextEncoder().encode(env.SESSION_SECRET)),
  ]) {
    const r = await app.fetch(
      new Request(origin + "/api/session", {
        headers: { Cookie: "gm_session=" + token },
      }),
      env,
    );
    assert.equal((await r.json()).user, null);
  }
});
test("logout clears the cookie and requires same-origin intent", async () => {
  const r = await app.fetch(
    new Request(origin + "/api/auth/logout", {
      method: "POST",
      headers: { Origin: origin },
    }),
    env,
  );
  assert.equal(r.status, 200);
  assert.match(r.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal(
    (
      await app.fetch(
        new Request(origin + "/api/auth/logout", {
          method: "POST",
          headers: { Origin: "https://evil.example" },
        }),
        env,
      )
    ).status,
    403,
  );
});
test("unconfigured Google login is reported honestly while the game still serves", async () => {
  const r = await app.fetch(new Request(origin + "/api/session"), {});
  assert.equal((await r.json()).googleConfigured, false);
  assert.equal(
    (await app.fetch(new Request(origin + "/api/auth/google/challenge"), {}))
      .status,
    503,
  );
  assert.equal((await app.fetch(new Request(origin + "/"), {})).status, 200);
});
