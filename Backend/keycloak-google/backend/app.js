import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authMiddleware from "./middlewares/authmiddleware.js";
import path from "node:path";
import "dotenv/config";
import csrfProtection from "./middlewares/csrf.middleware.js";
import {
  loginHandler,
  logoutHandler,
  keycloakLoginUrl,
  backchannelLogoutHandler,
  keycloakCIBA
} from "./controller/keycloak.controller.js";

const app = express();
export const sessionPath = path.join(
  import.meta.dirname,
  "json",
  "authSession.json",
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "http://localhost:5500",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);
// console.log(nonce);
app.get("/", (req, res) => {
  return res.send("<a href='/keycloak'>Login to keycloak</a>");
});

app.get("/keycloak", keycloakLoginUrl);
app.get("/auth/callback", loginHandler);

app.post("/auth/backchannel-logout", backchannelLogoutHandler);
app.post("/logout", csrfProtection, logoutHandler);
app.post("/auth/ciba", keycloakCIBA);
// Protected Routes
app.use(authMiddleware);
// app.post("/logout", logoutHandler);
// app.use()
app.get("/home", (req, res) => {
  const { sub, name } = req.user;
  return res.status(200).json({ sub, name });
});

app.listen("4000", "0.0.0.0", () =>
  console.log("server is listening on port 4000"),
);


// http://host.docker.internal:4000/auth/backchannel-logout