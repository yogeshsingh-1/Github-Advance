import express from "express";
import * as client from "openid-client";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express();
const issuer = new URL("http://localhost:8080/realms/myrealm");
const client_id = "yogesh";
const clientSecret =
  "YmXkfUpsaXzGpmwM2ia7ixCMm5QPBrIBwFpQtoLwdCpfyT1vchEytw5c6snsxKFNsb5cNskzOMScnT7k7yaAz5";
const redirect_uri = "http://localhost:4000/auth/callback";
// let config = await client.discovery(issuer, client_id, clientSecret)
const config = await client.discovery(
  issuer,
  client_id,
  clientSecret,
  undefined,
  {
    execute: [client.allowInsecureRequests],
  },
);

const authTransactions = new Map();
// console.log(process.env.client_id);
// console.log(process.env.client_secret);
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5500",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);
// app.use((req, res, next) => {
//   res.set({
//     "Access-Control-Allow-Origin": "http://localhost:5500",
//     "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
//     "Access-Control-Allow-Headers": "Content-Type, Authorization",
//     "Access-Control-Allow-Credentials": "true",
//   });

//   next();
// });

// console.log(nonce);
app.get("/", (req, res) => {
  return res.send("<a href='/keycloak'>Login to keycloak</a>");
});
app.get("/keycloak", async (req, res) => {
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
  res.status(200).json({ redirect_uri: redirectTo });
});
app.get("/auth/callback", async (req, res) => {
  try {
    console.log(req.cookies);
    const transactionId = req.cookies.auth_transaction;
    console.log(transactionId);
    const transaction = authTransactions.get(transactionId);

    if (!transaction || transaction.expiresAt <= Date.now()) {
      authTransactions.delete(transactionId);
      return res.sendStatus(401);
    }
    authTransactions.delete(transactionId);
    res.clearCookie("auth_transaction", cookieOption());
    const { code } = req.query;
    console.log("Query data", req.query);
    if (!code) return res.send("Unauthorized!.");

    const currentUrl = new URL(req.originalUrl, "http://localhost:4000");
    const tokens = await client.authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: transaction.code_verifier,
      expectedState: transaction.state,
      expectedNonce: transaction.nonce,
      idTokenExpected: true,
    });
    console.log("details", tokens.authorization_details);
    const { access_token } = tokens;

    // console.log(tokens.claims());
    const { sub, sid } = tokens.claims();

    const userInfo = await client.fetchUserInfo(config, access_token, sub);
    // client.buildEndSessionUrl(config);
    const user = await client.fetchUserInfo(
      config,
      access_token,
      tokens.claims().sub,
    );
    console.log(sid);
    res.cookie("sid", sid, cookieOption(6 * 60 * 60 * 1000));
    return res.redirect("http://localhost:5500");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Authentication failed",
    });
  }
});

app.listen("4000", "0.0.0.0", () =>
  console.log("server is listening on port 4000"),
);

function cookieOption(maxAge) {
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
