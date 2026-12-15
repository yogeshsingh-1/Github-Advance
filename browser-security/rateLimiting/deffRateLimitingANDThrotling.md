# Rate Limiting vs API Throttling (Hinglish)

## 1. Rate Limiting kya hai?

Rate Limiting ek technique hai jisme hum ek particular time window ke andar client ki allowed API requests ki maximum limit set karte hain.

Agar client limit cross karta hai, toh commonly extra requests reject kar di jati hain aur server `429 Too Many Requests` response return karta hai.

**Example:** Ek user ko 1 minute mein maximum 100 requests allowed hain.

- Request 1–100: Normal processing.
- Request 101 onwards: Reject with HTTP 429, jab tak limit ke according capacity available nahi hoti.

## 2. API Throttling kya hai?

API Throttling ek technique hai jisme hum API requests ki processing rate ko control karte hain, taaki backend par excessive load na aaye.

Delay-based throttling mein hum extra requests ko immediately reject karne ke bajaye unki processing delay karte hain.

**Example:** Ek user ki pehli 50 requests bina artificial delay ke process hoti hain. Uske baad delay apply hota hai.

- Request 1–50: No artificial delay.
- Request 51: 100 ms delay.
- Request 52: 200 ms delay.
- Request 53: 300 ms delay.

Yahan delay controller execute hone se pehle lagaya jata hai, response generate hone ke baad nahi.

## 3. Difference between Rate Limiting and Throttling

| Feature              | Rate Limiting (reject-based)                         | Throttling (delay-based)                                      |
| -------------------- | ---------------------------------------------------- | ------------------------------------------------------------- |
| Main purpose         | Allowed requests ki limit enforce karna              | Request processing ki speed control karna                     |
| Limit cross hone par | Extra request reject hoti hai                        | Extra request delay hoti hai                                  |
| HTTP status          | Usually 429 Too Many Requests                        | Controller ka normal HTTP status                              |
| Request processing   | Rejected request controller tak nahi jati            | Delayed request baad mein controller tak jati hai             |
| Response time        | Rejection usually immediately hota hai               | Response time badh jata hai                                   |
| Pending connections  | Rejected requests generally jaldi complete hoti hain | Delayed requests connections aur memory occupy kar sakti hain |
| Express package      | `express-rate-limit`                                 | `express-slow-down`                                           |
| Common use           | Hard usage limits, quotas, abuse control             | Soft limits, progressive delays                               |

> Important: Rate limiting aur throttling ki terminology industry mein overlap karti hai. Throttling ek broader concept bhi hai, jisme requests reject, delay ya queue ki ja sakti hain. Is guide mein comparison specifically reject-based rate limiting aur delay-based throttling ke beech hai.

## 4. Express.js example

### Installation

```bash
npm install express-rate-limit express-slow-down
```

### Rate Limiting

```javascript
import { rateLimit } from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);
```

Ye middleware ek client key (default IP-based) ke liye 1 minute ki window mein 100 requests allow karta hai. Limit cross hone par extra requests ko reject karta hai.

### Delay-based Throttling

```javascript
import { slowDown } from "express-slow-down";

const speedLimiter = slowDown({
  windowMs: 60 * 1000,
  delayAfter: 50,
  delayMs: (hits) => (hits - 50) * 100,
  maxDelayMs: 3000,
});

app.use(speedLimiter);
```

- `windowMs`: Request counting window.
- `delayAfter`: Threshold, jiske baad delay apply hoga.
- `delayMs`: Extra request par calculated delay.
- `maxDelayMs`: Maximum artificial delay per request.

`express-slow-down` requests ko sequentially process karne ki guarantee nahi deta. Multiple delayed requests parallel execute ho sakti hain.

## 5. Dono ko combine kaise karein?

```javascript
import express from "express";
import { rateLimit } from "express-rate-limit";
import { slowDown } from "express-slow-down";

const app = express();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
});

const speedLimiter = slowDown({
  windowMs: 60 * 1000,
  delayAfter: 50,
  delayMs: (hits) => (hits - 50) * 100,
  maxDelayMs: 3000,
});

app.use(limiter, speedLimiter);

app.get("/api/data", (req, res) => {
  res.json({ message: "Success" });
});

app.listen(3000);
```

### Request flow

```mermaid
flowchart TD
    A[Client Request] --> B[Rate Limiter]
    B --> C{Hard limit exceeded?}
    C -->|Yes| D[429 Too Many Requests]
    C -->|No| E[Slow Down Middleware]
    E --> F{Soft threshold exceeded?}
    F -->|Yes| G[Apply bounded delay]
    F -->|No| H[Controller]
    G --> H
    H --> I[Response]
```

Illustrative behaviour for a client when both counting windows start together:

| Request count | Behaviour               |
| ------------- | ----------------------- |
| 1–50          | Normal processing       |
| 51            | 100 ms delay            |
| 60            | 1 second delay          |
| 80–100        | Maximum 3 seconds delay |
| 101 onwards   | HTTP 429 rejection      |

Hard rate limiter ko pehle lagaya hai, taaki rejected requests unnecessary delay mein na rahein. Dono middleware ke counters independent hain, isliye actual window timing differ kar sakti hai.

## 6. Production considerations

- API Gateway ya reverse proxy par traffic limits configure karo.
- Multiple backend instances ke liye Redis jaise shared store ka use karo. Dono middleware ke liye separate store instances aur distinct key prefixes rakho.
- IP-based limits ke saath authenticated UserId, TenantId ya API key based limits consider karo. Reverse proxy ke peeche Express `trust proxy` configuration deployment ke according verify karo.
- Maximum delay set karo aur request timeout ke saath coordinate karo.
- Database aur expensive endpoints ko protect karne ke liye concurrency limiting consider karo.
- HTTP 429 milne par clients ko appropriate backoff aur `Retry-After` header (jab available ho) respect karna chahiye.
- Rate limiting aur throttling network-level DDoS protection ka replacement nahi hain.
- Example limits illustrative hain; actual limits traffic, latency aur server capacity ke according decide karo.

## 7. Interview answer

Rate limiting restricts the number of requests a client can make within a specified time window and commonly rejects excessive requests with HTTP 429. Throttling controls the rate of request processing and may delay, queue, or reject requests. In Express.js, `express-rate-limit` can enforce a hard limit, while `express-slow-down` can implement progressive delays as a soft limit.

## 8. Short summary

- **Threshold:** Woh predefined limit jiske baad action start hota hai.
- **Rate Limiting:** Ek time window mein kitni requests allow karni hain.
- **Delay-based Throttling:** Extra requests ki processing ko kitna slow karna hai.
- **Concurrency Limiting:** Ek time par kitni requests simultaneously process karni hain.

Dono application-level middleware client ko request send karne se directly nahi rokte. Ye server par request ko handle karne ka behaviour control karte hain.
