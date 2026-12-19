import express from "express";
import * as client from "openid-client";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
const app = express();
const issuer = new URL("http://127.0.0.1:8080/realms/myrealm");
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

// console.log(process.env.client_id);
// console.log(process.env.client_secret);
app.use(express.json());
app.use((req, res, next) => {
  res.set({
    "Access-Control-Allow-Origin": "http://localhost:5500",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  });

  next();
});
let nonce = randomUUID();
let code_verifier = client.randomPKCECodeVerifier();
console.log(nonce);
app.get("/", (req, res) => {
  return res.send("<a href='/keycloak'>Login to keycloak</a>");
});
app.get("/keycloak", async (req, res) => {
  let code_challenge_method = "S256";

  let code_challenge = await client.calculatePKCECodeChallenge(code_verifier);

  let parameters = {
    redirect_uri,
    scope: "openid email profile",
    code_challenge,
    code_challenge_method,
    prompt: "login",
    nonce,
  };
  let redirectTo = client.buildAuthorizationUrl(config, parameters);
  // console.log(redirectTo)
  res.redirect(redirectTo);
});
app.get("/auth/callback", async (req, res) => {
  console.log(req.query);
  const { code } = req.query;
  if (!code) return res.send("Unauthorized!.");

  const currentUrl = new URL(req.originalUrl, "http://localhost:4000");
  const tokens = await client.authorizationCodeGrant(config, currentUrl, {
    pkceCodeVerifier: code_verifier,
    // expectedState: state,
    expectedNonce: nonce,
    idTokenExpected: true,
  });
  console.log("details", tokens.authorization_details);
  const { access_token } = tokens;

  const { sub } = tokens.claims();

  const userInfo = await client.fetchUserInfo(config, access_token, sub);

  return res.json(userInfo);
});

app.listen("4000", "0.0.0.0", () =>
  console.log("server is listening on port 4000"),
);


// http://localhost:4000/auth/callback?session_state=YbhEP6zI9ZjIJgZ-vNiJJMem&iss=http%3A%2F%2F127.0.0.1%3A8080%2Frealms%2Fmyrealm&code=c00e4817-19b6-d537-e68e-90adb2154ae6.YbhEP6zI9ZjIJgZ-vNiJJMem.ffe97178-3eda-4cda-8b4f-a4c08dc7e468

// Bhai, state aur nonce dono security parameters hain, lekin dono ka purpose alag hai.
// - State: Authorization request aur callback ko verify karta hai. (in query)
// - Nonce: Authentication request aur ID token ko verify karta hai. (in token)

// docker run -d --name keycloak -p 127.0.0.1:8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:26.8.3 start-dev
