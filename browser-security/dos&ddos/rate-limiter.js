const rateLimiterData = new Map();
function ratelimiter(req, res, next) {
  const currentTime = Date.now();
  if (!rateLimiterData.has(req.ip)) {
    rateLimiterData.set(req.ip, {
      startTime: currentTime,
      count: 1,
    });
    return next();
  }
  //   10000ms -> 10sec
  if (currentTime - rateLimiterData.get(req.ip).startTime >= 10000) {
    rateLimiterData.set(req.ip, {
      startTime: currentTime,
      count: 1,
    });
  } else {
    const currentRateLimitData = rateLimiterData.get(req.ip);
    currentRateLimitData.count++;
    // only 2 request are allowed in 10 sec
    if (count > 2) {
      return res.status(429).json({ msg: "Too Many Requests." });
    }
  }
  next();
}

function ratelimiter1(req, res, next) {
  const currentTime = Date.now();
  const ip = req.ip;
  const data = rateLimiterData.get(ip);

  if (!data || currentTime - data.startTime >= 10000) {
    rateLimiterData.set(ip, {
      startTime: currentTime,
      count: 1,
    });

    return next();
  }

  data.count++;

  if (data.count > 2) {
    return res.status(429).json({
      msg: "Too Many Requests.",
    });
  }

  next();
}
