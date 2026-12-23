import { sessionPath } from "../app.js";
import { readFileSync, writeFileSync } from "node:fs";
import { cookieOption } from "../controller/keycloak.controller.js";

function authMiddleware(req, res, next) {
  const sid = req.cookies.sid;

  if (!sid) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  const userSessions = JSON.parse(readFileSync(sessionPath, "utf-8"));

  const currentUserSessionIdx = userSessions.findIndex(
    (session) => session.sessionId === sid,
  );

  const currentUserSession = userSessions[currentUserSessionIdx];

  if (
    !currentUserSession ||
    !Number.isFinite(currentUserSession.expiresAt) ||
    currentUserSession.expiresAt <= Date.now()
  ) {
    if (currentUserSessionIdx !== -1) {
      userSessions.splice(currentUserSessionIdx, 1);
      writeFileSync(sessionPath, JSON.stringify(userSessions));
    }

    res.clearCookie("sid", cookieOption());

    return res.status(401).json({
      message: "Invalid or expired session.",
    });
  }

  req.user = currentUserSession;

  return next();
}

export default authMiddleware;
