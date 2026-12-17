import express from "express";
import { OAuth2Client } from "google-auth-library";
const app = express();
const client = new OAuth2Client({
  redirectUri: "http://localhost:4000/google/callback",
  client_id: process.env.client_id,
  client_secret: process.env.client_secret,
});
console.log(process.env.client_id);
console.log(process.env.client_secret);
app.use(express.json());

app.get("/", async (req, res) => {
  const loginUrl = client.generateAuthUrl({
    response_type: "code",
    scope: ["profile", "email", "openid"],
  });
  //   return res.redirect(loginUrl);
  return res.send(`<a href=${loginUrl}>Login to Google</a>`);
});
app.get("/google/callback", async (req, res) => {
  //   const loginUrl = client.generateAuthUrl({
  //     response_type: "code",
  //     scope: ["profile", "email", "openid"],
  //   });
  //   return res.redirect(loginUrl);
  //   console.log(req.body);
  //   console.log(req.query);
  const { code } = req.query;
  if (code) {
    const { tokens } = await client.getToken(code);

    console.log(tokens);
    const { id_token } = tokens;
    client.getTokenInfo();

    return res.send();
  }
  return res.send("You are not authenticated ");
});

app.listen("4000", "0.0.0.0", () =>
  console.log("server is listening  on port 4000"),
);
