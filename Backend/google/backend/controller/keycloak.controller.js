import * as client from "openid-client";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import { sessionPath } from "../app.js";
import { readFileSync, writeFileSync } from "node:fs";
const SESSION_TTL = 6 * 60 * 60 * 1000;
const authTransactions = new Map();
const issuer = new URL("http://127.0.0.1:8081/realms/myrealm");
const client_id = "yogesh";
const clientSecret =
  "YmXkfUpsaXzGpmwM2ia7ixCMm5QPBrIBwFpQtoLwdCpfyT1vchEytw5c6snsxKFNsb5cNskzOMScnT7k7yaAz5";
const config = await client.discovery(
  issuer,
  client_id,
  clientSecret,
  undefined,
  {
    execute: [client.allowInsecureRequests],
  },
);

const redirect_uri = "http://localhost:4000/auth/callback";

export async function keycloakLoginUrl(req, res) {
  let nonce = client.randomNonce();
  const state = client.randomState();
  let code_verifier = client.randomPKCECodeVerifier();
  let code_challenge = await client.calculatePKCECodeChallenge(code_verifier);

  let parameters = {
    redirect_uri,
    scope: "openid email profile",
    code_challenge,
    code_challenge_method: "S256",
    prompt: "login",
    nonce,
    state,
  };
  const transactionId = randomUUID();

  authTransactions.set(transactionId, {
    nonce,
    state,
    code_verifier,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });
  let redirectTo = client.buildAuthorizationUrl(config, parameters);
  res.cookie("auth_transaction", transactionId, cookieOption(10 * 60 * 1000));
  // res.status(200).json({ redirectTo });
  return res.redirect(302, redirectTo.toString());
}
export async function loginHandler(req, res) {
  try {
    const transactionId = req.cookies.auth_transaction;
    const transaction = authTransactions.get(transactionId);

    // Consume authentication transaction
    authTransactions.delete(transactionId);
    res.clearCookie("auth_transaction", cookieOption());

    // Validate transaction
    if (!transaction || transaction.expiresAt <= Date.now()) {
      return res.sendStatus(401);
    }

    const currentUrl = new URL(req.originalUrl, "http://localhost:4000");

    // Exchange authorization code
    const tokens = await client.authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: transaction.code_verifier,
      expectedState: transaction.state,
      expectedNonce: transaction.nonce,
      idTokenExpected: true,
    });
    const { id_token } = tokens;
    // console.log(tokens.claims());
    const { sub, sid, preferred_username: name } = tokens.claims();

    // Read existing sessions
    let sessionData = JSON.parse(readFileSync(sessionPath, "utf-8"));

    const now = Date.now();

    // Remove expired and previous browser sessions
    sessionData = sessionData.filter(
      (session) =>
        session.expiresAt > now && session.sessionId !== req.cookies.sid,
    );

    // Create application session
    const sessionId = crypto.randomUUID();

    sessionData.push({
      sessionId,
      keycloakSid: sid,
      sub,
      name,
      id_token,
      createdAt: now,
      expiresAt: now + SESSION_TTL,
    });

    // Save application session
    writeFileSync(sessionPath, JSON.stringify(sessionData, null, 2));

    // Set application session cookie
    res.cookie("sid", sessionId, cookieOption(SESSION_TTL));

    return res.redirect("http://localhost:5500");
    // return res.status(301).json({ redirectTo: "http://localhost:5500" });
  } catch (error) {
    console.error("Authentication failed:", error.name);
    return res.status(500).json({
      message: "Authentication failed",
    });
  }
}

export async function logoutHandler(req, res) {
  try {
    const sid = req.cookies.sid;
    const userSessions = JSON.parse(readFileSync(sessionPath, "utf-8"));
    const currentUserSessionIdx = userSessions.findIndex(
      (session) => session.sessionId === sid,
    );
    const currentUserSession = userSessions[currentUserSessionIdx];
    if (currentUserSessionIdx != -1) {
      userSessions.splice(currentUserSessionIdx, 1);
      writeFileSync(sessionPath, JSON.stringify(userSessions));
    }

    const logoutUrl = client.buildEndSessionUrl(config, {
      client_id,
      post_logout_redirect_uri: "http://localhost:5500",
      id_token_hint: currentUserSession.id_token,
      // state: client.randomState(),
    });
    console.log(logoutUrl);

    // Clear application session cookie
    res.clearCookie("sid", cookieOption()); // Redirect to Keycloak logout endpoint
    console.log(logoutUrl);
    // return res.redirect(302, logoutUrl.toString());
    return res.status(200).json({ redirectTo: logoutUrl });
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed.",
    });
  }
}

export function cookieOption(maxAge) {
  const options = {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
  };

  if (maxAge != null) {
    options.maxAge = maxAge;
  }

  return options;
}
