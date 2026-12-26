const allowedOrigins = new Set(["http://localhost:5500"]);

export default function csrfProtection(req, res, next) {
  const origin = req.headers.origin;

  if (!allowedOrigins.has(origin)) {
    return res.status(403).json({
      message: "Invalid request origin.",
    });
  }

  return next();
}
