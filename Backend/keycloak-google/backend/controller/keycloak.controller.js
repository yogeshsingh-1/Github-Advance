import * as client from "openid-client";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import { sessionPath } from "../app.js";
import { readFileSync, writeFileSync } from "node:fs";
import { createRemoteJWKSet, jwtVerify } from "jose";
import jwt from "jsonwebtoken";
import "dotenv/config";
const SESSION_TTL = 6 * 60 * 60 * 1000;
const authTransactions = new Map();
const issuer = new URL(process.env.KEYCLOAK_ISSUER);
const client_id = process.env.KEYCLOAK_CLIENT_ID;
const clientSecret = process.env.KEYCLOAK_CLIENT_SECRET;

const config = await client.discovery(
  issuer,
  client_id,
  clientSecret,
  undefined,
  {
    execute: [client.allowInsecureRequests], // openid-client ko HTTP protocol par requests send karne ki permission deta hai.
  },
);

const metadata = config.serverMetadata();

const JWKS = createRemoteJWKSet(new URL(metadata.jwks_uri));

const LOGOUT_EVENT = "http://schemas.openid.net/event/backchannel-logout";
const publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4QXFWEA2D+2ejExkZzeK+jvehz9leXNuI8QweBmOp9KjYGS2TpvEw4ft5qHV/O+eKRiCYZohk5tDZ58zT0MoT0qx2LJ4QwqaW1xUoFFCTSaHKWGPLYafsD4Ybk0Ql+V9bC9CBoon9IW5wGewzjChIbsGIpAzP5FrUfuB92O+5XJ/7CiCtRO5O2UNjxGT1kjvhUWjbTBlz2DOvCDR+OEhWv1CxuORizbgNjmwmqH8JHkJPElBBV7uoLLr9Y2MU3dprtJ95R//tsyOoG8U7dUMEMvzHOlabVwTmM9arb36y+FjC+jHXU0ISOWz0+tMW7YkEA/vs27b0GT4FZw9Kxs0lQIDAQAB
-----END PUBLIC KEY-----`;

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
    // prompt: "login",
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

    // Validate session existence first
    if (!sid || currentUserSessionIdx === -1) {
      res.clearCookie("sid", cookieOption());

      return res.status(200).json({
        redirectTo: "http://localhost:5500",
      });
    }

    const currentUserSession = userSessions[currentUserSessionIdx];

    // Generate logout URL
    const logoutUrl = client.buildEndSessionUrl(config, {
      client_id,
      post_logout_redirect_uri: "http://localhost:5500",
      id_token_hint: currentUserSession.id_token,
    });

    // Remove application session
    userSessions.splice(currentUserSessionIdx, 1);
    writeFileSync(sessionPath, JSON.stringify(userSessions));

    // Clear application session cookie
    res.clearCookie("sid", cookieOption());

    return res.status(200).json({ redirectTo: logoutUrl.toString() });
  } catch (error) {
    console.error("Logout failed:", error.name);

    return res.status(500).json({
      message: "Logout failed.",
    });
  }
}
const BACKCHANNEL_LOGOUT_EVENT =
  "http://schemas.openid.net/event/backchannel-logout";

export async function backchannelLogoutHandler(req, res) {
  const { logout_token } = req.body ?? {};

  if (typeof logout_token !== "string" || !logout_token) {
    return res.sendStatus(400);
  }

  let sid;

  // Verify Keycloak logout token
  try {
    const { payload } = await jwtVerify(logout_token, JWKS, {
      issuer: metadata.issuer,
      audience: client_id,
      algorithms: ["RS256"],
      requiredClaims: ["iat", "jti", "events", "sid", "exp"],
      maxTokenAge: "5 minutes",
      clockTolerance: 5,
    });

    const event = payload.events?.[BACKCHANNEL_LOGOUT_EVENT];

    // Validate logout-specific claims
    if (
      !event ||
      typeof event !== "object" ||
      Array.isArray(event) ||
      typeof payload.sid !== "string" ||
      !payload.sid ||
      typeof payload.jti !== "string" ||
      !payload.jti ||
      Object.hasOwn(payload, "nonce")
    ) {
      return res.sendStatus(400);
    }

    sid = payload.sid;
  } catch (error) {
    console.error("Invalid logout token:", error.name);
    return res.sendStatus(400);
  }

  // Remove application sessions
  try {
    const sessions = JSON.parse(readFileSync(sessionPath, "utf-8"));

    const updatedSessions = sessions.filter(
      (session) => session.keycloakSid !== sid,
    );

    writeFileSync(sessionPath, JSON.stringify(updatedSessions, null, 2));

    return res.sendStatus(200);
  } catch (error) {
    console.error("Session removal failed:", error.name);
    return res.sendStatus(500);
  }
}
export async function keycloakCIBA(req, res) {
  try {
    const { username } = req.body ?? {};

    if (typeof username !== "string" || !username.trim()) {
      return res.status(400).json({
        message: "Username is required",
      });
    }

    const response =
      await client.initiateBackchannelAuthentication(config, {
        scope: "openid email profile",
        login_hint: username.trim(),
      });

    const tokens =
      await client.pollBackchannelAuthenticationGrant(
        config,
        response
      );

    // Create application session here
    // Store required tokens securely on the server
    // Set httpOnly session cookie

    return res.status(200).json({
      message: "Authentication successful",
    });
  } catch (error) {
    console.error("CIBA Authentication Failed:", error.name);

     console.error("Name:", error.name);
  console.error("Code:", error.code);
  console.error("Message:", error.message);

  if (error.cause instanceof Response) {
    console.log("Status:", error.cause.status);
    console.log("URL:", error.cause.url);
    console.log("Body:", await error.cause.clone().text());
  }

  return res.sendStatus(500);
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


// .\kc.bat start-dev --spi-ciba-auth-channel--ciba-http-auth-channel--http-authentication-channel-uri=http://localhost:4000/ciba/request