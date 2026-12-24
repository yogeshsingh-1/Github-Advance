import * as client from "openid-client";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import { sessionPath } from "../app.js";
import { readFileSync, writeFileSync } from "node:fs";
import { createRemoteJWKSet, jwtVerify } from "jose";
import jwt from "jsonwebtoken";
const SESSION_TTL = 6 * 60 * 60 * 1000;
const authTransactions = new Map();
const issuer = new URL("http://127.0.0.1:8080/realms/myrealm");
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
const metadata = config.serverMetadata();

const JWKS = createRemoteJWKSet(
  new URL(metadata.jwks_uri)
);

const LOGOUT_EVENT =
  "http://schemas.openid.net/event/backchannel-logout";
const publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEApIozgrFQ0wo9TipEf2hahgkuysM4KiF7F2BRtwrviXyEVPc2Fy2dMp2bnpXAeh00J9e4DBUOE0Bbw+3wofk1Da0eQICKeI7tPnBR6ol1HJlBpLPePJvuWhnH/GBxSMakJjMapmPykCwthEMkMUmXSUJdOXtjOfneyF3lWw1zWqzjStEeCukw/X2J/0uJBYUZL6wbQ4a0PWFEwQzKXxmyLdHx5X45yXp5PljQUd3qZPNAtBsjwBnfXSK2XwuS+OocxSLWQoiTBl0e/0/emS0iruQ6SGll8ZFGNIQvp/KREyyZY2pDi8h8ORe3+OroofZILhQT6mATTkvOVnLv6+GIYwIDAQAB
-----END PUBLIC KEY-----`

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
const BACKCHANNEL_LOGOUT_EVENT =
  "http://schemas.openid.net/event/backchannel-logout";

export async function backchannelLogoutHandler(req, res) {
  const { logout_token } = req.body ?? {};

  if (typeof logout_token !== "string") {
    return res.sendStatus(400);
  }

  let payload;

  // Verify Keycloak logout token
  try {
    payload = jwt.verify(logout_token, publicKey, {
      algorithms: ["RS256"],
      issuer: issuer.toString(),
      audience: client_id,
      maxAge: "5m",
      clockTolerance: 5,
    });

    const event = payload.events?.[BACKCHANNEL_LOGOUT_EVENT];

    // Validate logout token claims
    if (
      !event ||
      typeof event !== "object" ||
      Array.isArray(event) ||
      typeof payload.sid !== "string" ||
      !payload.sid ||
      typeof payload.exp !== "number" ||
      typeof payload.iat !== "number" ||
      payload.iat > Date.now() / 1000 + 5 ||
      typeof payload.jti !== "string" ||
      Object.hasOwn(payload, "nonce")
    ) {
      return res.sendStatus(400);
    }

  } catch (error) {
    console.error("Invalid logout token:", error.name);
    return res.sendStatus(400);
  }

  // Remove application sessions
  try {
    const sessions = JSON.parse(
      readFileSync(sessionPath, "utf-8")
    );

    const updatedSessions = sessions.filter(
      (session) => session.keycloakSid !== payload.sid
    );

    writeFileSync(
      sessionPath,
      JSON.stringify(updatedSessions, null, 2)
    );

    return res.sendStatus(200);

  } catch (error) {
    console.error("Session removal failed:", error.name);
    return res.sendStatus(500);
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



// const { payload } = await jwtVerify(logout_token, JWKS, {
//   issuer: metadata.issuer,
//   audience: client_id,
//   algorithms: ["RS256"],
//   requiredClaims: ["iat", "exp", "jti", "events"],
//   maxTokenAge: "5 minutes",
//   clockTolerance: 5,
// }) //  key ,payload , protectedheader

// const event = payload.events?.[LOGOUT_EVENT];

// if (
//   !event ||
//   typeof event !== "object" ||
//   Array.isArray(event) ||
//   typeof payload.sid !== "string" ||
//   !payload.sid ||
//   typeof payload.jti !== "string" ||
//   Object.hasOwn(payload, "nonce")
// ) {
//   return res.sendStatus(400);
// }

// Backchannel Logout flow
// Isme Keycloak automatically tumhare backend ko notify karega jab administrator kisi user ka session terminate karega. 