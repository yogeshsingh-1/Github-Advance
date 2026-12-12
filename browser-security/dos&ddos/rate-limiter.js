const rateLimiterData = {};
function ratelimiter(req, res, next) {
  const currentTime = Date.now();
  if (!rateLimiterData[req.ip]) {
    rateLimiterData[req.ip] = {
      startTime: currentTime,
      count: 1,
    };
    return next();
  }
  //   10000ms -> 10sec
  if (currentTime - rateLimiterData[req.ip].startTime > 10000) {
    rateLimiterData[req.ip] = {
      startTime: currentTime,
      count: 1,
    };
  } else {
    rateLimiterData[req.ip].count++;
    // only 2 request are allowed in 10 sec
    if (rateLimiterData[req.ip].count > 2) {
      return res.status(429).json({ msg: "Too Many Requests." });
    }
  }
  next();
}
