import express from "express";
import { OAuth2Client } from "google-auth-library";
import "dotenv/config";
const app = express();
const client = new OAuth2Client({
  redirectUri: "http://localhost:4000/google/callback",
  client_id: process.env.client_id,
  client_secret: process.env.client_secret,
});
console.log(process.env.client_id);
// console.log(process.env.client_secret);
app.use(express.json());
app.use((req, res, next) => {
  res.set({
    "Access-Control-Allow-Origin": "http://localhost:5500",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  });

  // res.set("Content-Type", "application/json");
  next();
});
app.get("/", async (req, res) => {
  const loginUrl = client.generateAuthUrl({
    response_type: "code",
    scope: ["profile", "email", "openid"],
    prompt: "consent",
    state: crypto.randomUUID(),
  });
  //   return res.redirect(loginUrl);
  return res.send(`<a href=${loginUrl}>Login to Google</a>`);
});
app.get("/google/callback", async (req, res) => {
  const { code } = req.query;
  if (code) {
    const { tokens } = await client.getToken(code);

    console.log(tokens);
    const { id_token } = tokens;
    const result = await client.verifyIdToken({
      idToken: id_token,
      audience: process.env.client_id,
    });
    return res.status(200).send(`
    <h3>${JSON.stringify(result.getPayload())}</h3>
    <a href="http://localhost:4000">Go to main page</a>`);
  }
  return res.send("You are not authenticated.");
});
app.post("/auth/google", async (req, res) => {
  console.log(req.body);
  const { credential } = req.body;
  if (!credential) {
    return req.status(401).send("Unauthorized login.");
  }
  const response = await client.verifyIdToken({ idToken: credential });
  return res.status(200).json(response.getPayload());
});

app.listen("4000", "0.0.0.0", () =>
  console.log("server is listening on port 4000"),
);
