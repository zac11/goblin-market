import { jwtVerify, SignJWT, createRemoteJWKSet } from "jose";
const GOOGLE_KEYS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
const SESSION = "gm_session",
  CHALLENGE = "gm_google_nonce";
const encoder = new TextEncoder();
const json = (value, status = 200, headers = {}) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
function cookies(req) {
  return Object.fromEntries(
    (req.headers.get("cookie") || "")
      .split(";")
      .map((s) => s.trim().split(/=(.*)/s).slice(0, 2))
      .filter(([k, v]) => k && v),
  );
}
const cookie = (name, value, age) =>
  `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
export async function verifyGoogleIdToken(token, clientId, keys = GOOGLE_KEYS) {
  return (
    await jwtVerify(token, keys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
      algorithms: ["RS256"],
    })
  ).payload;
}
export function createWorker(assets = {}, options = {}) {
  return {
    async fetch(request, env = {}) {
      const url = new URL(request.url);
      const configured = !!(
        env.GOOGLE_CLIENT_ID && env.SESSION_SECRET?.length >= 32
      );
      const key = env.SESSION_SECRET
        ? encoder.encode(env.SESSION_SECRET)
        : null;
      const jar = cookies(request);
      const verifyGoogle = options.verifyGoogle || verifyGoogleIdToken;
      if (url.pathname === "/api/session" && request.method === "GET") {
        let user = null;
        if (key && jar[SESSION])
          try {
            const { payload } = await jwtVerify(jar[SESSION], key, {
              issuer: "goblin-market",
              audience: url.origin,
              algorithms: ["HS256"],
            });
            if (payload.sub && typeof payload.email === "string")
              user = {
                id: payload.sub,
                email: payload.email,
                name: typeof payload.name === "string" ? payload.name : "",
              };
          } catch {}
        return json({
          user,
          googleConfigured: configured,
          ...(configured ? { clientId: env.GOOGLE_CLIENT_ID } : {}),
        });
      }
      if (
        url.pathname === "/api/auth/google/challenge" &&
        request.method === "GET"
      ) {
        if (!configured)
          return json(
            { error: "Google sign-in has not been configured." },
            503,
          );
        const bytes = crypto.getRandomValues(new Uint8Array(24));
        const nonce = Array.from(bytes, (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
        return json({ nonce }, 200, {
          "Set-Cookie": cookie(CHALLENGE, nonce, 300),
        });
      }
      if (url.pathname.startsWith("/api/auth/") && request.method === "POST") {
        if (request.headers.get("Origin") !== url.origin)
          return json(
            { error: "This sign-in request came from another origin." },
            403,
          );
        if (url.pathname === "/api/auth/logout") {
          return json({ ok: true }, 200, {
            "Set-Cookie": cookie(SESSION, "", 0),
          });
        }
        if (url.pathname === "/api/auth/google") {
          if (!configured)
            return json(
              { error: "Google sign-in has not been configured." },
              503,
            );
          if (
            !request.headers.get("content-type")?.startsWith("application/json")
          )
            return json({ error: "Expected a JSON sign-in request." }, 415);
          if (Number(request.headers.get("content-length")) > 12000)
            return json({ error: "Invalid sign-in request." }, 413);
          try {
            const raw = await request.text();
            if (raw.length > 12000)
              return json({ error: "Invalid sign-in request." }, 413);
            const { credential } = JSON.parse(raw);
            if (
              typeof credential !== "string" ||
              credential.length > 10000 ||
              !jar[CHALLENGE]
            )
              throw new Error("invalid");
            const profile = await verifyGoogle(
              credential,
              env.GOOGLE_CLIENT_ID,
            );
            if (
              profile.nonce !== jar[CHALLENGE] ||
              profile.email_verified !== true ||
              typeof profile.email !== "string" ||
              typeof profile.sub !== "string" ||
              !profile.sub
            )
              throw new Error("invalid");
            const user = {
              id: "google:" + profile.sub,
              email: profile.email.slice(0, 320),
              name:
                typeof profile.name === "string"
                  ? profile.name.slice(0, 100)
                  : "",
            };
            const token = await new SignJWT({
              email: user.email,
              name: user.name,
            })
              .setProtectedHeader({ alg: "HS256" })
              .setSubject(user.id)
              .setIssuer("goblin-market")
              .setAudience(url.origin)
              .setIssuedAt()
              .setExpirationTime("8h")
              .sign(key);
            const response = json({ user });
            response.headers.append(
              "Set-Cookie",
              cookie(SESSION, token, 28800),
            );
            response.headers.append("Set-Cookie", cookie(CHALLENGE, "", 0));
            return response;
          } catch {
            return json(
              {
                error:
                  "Google sign-in could not be verified. Please close this window and try again.",
              },
              401,
            );
          }
        }
      }
      if (url.pathname.startsWith("/api/"))
        return json({ error: "Not found" }, 404);
      const path = Object.hasOwn(assets, url.pathname)
        ? url.pathname
        : url.pathname === "/"
          ? "/index.html"
          : null;
      const asset = path && assets[path];
      if (asset && ["GET", "HEAD"].includes(request.method))
        return new Response(request.method === "HEAD" ? null : asset.body, {
          headers: {
            "Content-Type": asset.type,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": path.startsWith("/assets/")
              ? "public, max-age=31536000, immutable"
              : "no-cache",
            "Referrer-Policy": "strict-origin-when-cross-origin",
          },
        });
      return new Response("Not found", { status: 404 });
    },
  };
}
