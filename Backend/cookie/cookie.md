# Agar cookie set karte waqt domain attribute provide nahi karte ho, toh browser cookie ko response dene wale server ke exact hostname par set karta hai. Ise Host-only Cookie kehte hain.
res.cookie("sid", sessionId, {
  httpOnly: true,
  path: "/"
});