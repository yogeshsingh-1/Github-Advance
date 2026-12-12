# Denial of Service (DoS) Attack

## 1. DoS Attack kya hai?

DoS (Denial of Service) ek cyberattack hai jisme attacker kisi server, website, API ya network ko unavailable banane ki koshish karta hai, taaki legitimate users service ko access na kar sakein.

Is attack ka main target **Availability** hota hai, jo CIA Triad (Confidentiality, Integrity, Availability) ka ek part hai.

Attacker server ke resources exhaust kar sakta hai ya kisi vulnerability ka fayda uthakar service ko disrupt kar sakta hai.

## 2. DoS Attack kaise work karta hai?

Maan lo ek Node.js server normal conditions mein 1,000 requests per second handle kar sakta hai. Agar incoming traffic ya expensive operations server ki capacity se zyada resource consumption karne lagen, toh legitimate requests slow ho sakti hain ya fail ho sakti hain.

```text
Normal condition:

Users --> Server --> Response

DoS condition:

Abusive traffic --> Server (Overloaded)
Legitimate user --> Server --> Timeout / Error
```

Server overload hone par:

- CPU aur RAM usage increase ho sakta hai.
- Network bandwidth exhaust ho sakti hai.
- Database connection pool full ho sakta hai.
- API response time increase ho sakta hai.
- Users ko timeout, 503 ya connection errors mil sakte hain.

> 1,000 requests per second sirf ek illustrative example hai. Actual capacity hardware, application logic aur infrastructure par depend karti hai.

## 3. Types of DoS Attacks

| Type                     | Description                                                         |
| ------------------------ | ------------------------------------------------------------------- |
| Volumetric Attack        | Network bandwidth consume karke service unavailable karna.          |
| Protocol Attack          | Network protocol ya connection-handling resources ko exhaust karna. |
| Application Layer Attack | Application ya API ke resources ko exhaust karna.                   |
| Vulnerability-based DoS  | Software bug ka fayda uthakar application ko crash ya hang karna.   |

### Common examples

- **HTTP Flood:** Excessive HTTP requests se web application overload ho sakti hai.
- **SYN Flood:** TCP connection-handling resources exhaust ho sakte hain.
- **UDP Flood:** Excessive UDP traffic network resources consume kar sakta hai.
- **Slowloris:** Incomplete HTTP requests se server ke available connection resources consume ho sakte hain.
- **ReDoS (Regular Expression Denial of Service):** Inefficient regular expression par crafted input ke karan excessive CPU processing ho sakti hai.

## 4. DDoS Attack kya hai?

DDoS (Distributed Denial of Service) mein multiple distributed systems se traffic ya malicious activity aati hai. In systems mein compromised devices bhi ho sakte hain, jinke group ko botnet kaha jata hai.

```text
Device A ----+
Device B ----+--> Target Server --> Service Disruption
Device C ----+
Device D ----+
```

## 5. DoS vs DDoS

| Feature       | DoS                   | DDoS                         |
| ------------- | --------------------- | ---------------------------- |
| Attack source | Generally ek source   | Multiple distributed sources |
| Scale         | Generally smaller     | Potentially much larger      |
| Detection     | Relatively easier     | More difficult               |
| IP blocking   | Kabhi-kabhi effective | Akela sufficient nahi hota   |
| Target        | Availability          | Availability                 |

DDoS, DoS ka distributed form hai. Dono mein service availability compromise ho sakti hai.

## 6. Node.js application par DoS ka impact

Node.js mein JavaScript event loop par run hoti hai. Agar koi CPU-intensive synchronous operation event loop ko block kar de, toh doosri requests bhi wait karengi.

Common risk areas:

- Large request bodies.
- Expensive database queries aur unlimited pagination.
- Inefficient regular expressions.
- CPU-intensive synchronous operations.
- Unlimited file uploads.
- Unbounded concurrency aur database connection usage.
- Expensive login, reporting aur export endpoints.

## 7. DoS Attack ko kaise prevent ya mitigate karein?

### 7.1 Rate Limiting

Rate limiting ek defined time window mein client ko limited requests allow karti hai.

Install:

```bash
npm install express-rate-limit
```

Express example:

```javascript
import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);
app.use(express.json({ limit: "1mb" }));

app.get("/api/users", (req, res) => {
  res.json({ message: "Success" });
});

app.listen(3000);
```

Is example mein ek client IP ko API par 1 minute mein 100 requests allow hongi. Limit exceed hone par HTTP `429 Too Many Requests` response milega.

**Production considerations:**

- Multiple server instances ke liye Redis-based shared rate-limit store use karein; default in-memory store instances ke beech shared nahi hota.
- Reverse proxy ke peeche Express `trust proxy` ko actual trusted proxy topology ke according configure karein. Blindly `true` set na karein.
- Authenticated APIs par user ID aur tenant ID based limits bhi useful hain. Login par IP aur account based controls combine karein.
- Request limit actual workload ke according choose karein. Example ki 100 requests/minute limit universal recommendation nahi hai.
- Rate limiting alone large-scale DDoS ko prevent nahi kar sakti.

### 7.2 Request Body Size Limit

```javascript
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
```

Isse JSON aur URL-encoded request bodies ke sizes limit ho jate hain. Limit exceed hone par normally `413 Content Too Large` response milta hai. File uploads aur other content types ke liye separate limits configure karein.

### 7.3 Request Timeout

Slow ya incomplete incoming requests ko indefinitely open nahi rehne dena chahiye.

```javascript
const server = app.listen(3000);

server.headersTimeout = 10_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 5_000;
```

Ye illustrative values hain. `requestTimeout` complete incoming request receive karne ke liye hai; ye route handler ya database query execution ko automatically cancel nahi karta. Unke liye separate timeout aur cancellation controls chahiye.

### 7.4 Database Protection

- PostgreSQL mein appropriate `statement_timeout` configure karein.
- Connection pool ka maximum size define karein.
- Queries optimize karein aur required indexes add karein.
- Pagination aur export size limit karein.
- Database-heavy endpoints par concurrency limits lagayein.
- Frequently requested data ko Redis mein cache kar sakte hain, jahan suitable ho.

### 7.5 WAF, CDN aur Reverse Proxy

- WAF (Web Application Firewall) suspicious HTTP traffic filter karne mein help karta hai.
- CDN aur upstream DDoS protection traffic ko origin server tak pahunchne se pehle mitigate kar sakte hain.
- Nginx ya API gateway par connection, request aur body-size limits configure karein.
- Origin server ko direct public bypass se protect karein, jahan architecture allow kare.

### 7.6 Monitoring and Alerting

In metrics ko monitor karein:

- Requests per second aur HTTP 429/503 responses.
- CPU, memory aur network bandwidth usage.
- API latency aur Node.js event loop lag.
- Active connections aur database pool saturation.

Sudden traffic spike attack bhi ho sakta hai aur genuine user traffic bhi. Isliye sirf ek metric ke basis par attack confirm nahi karna chahiye.

## 8. Recommended Protection Architecture

```text
Client
  |
  v
CDN / Upstream DDoS Protection / WAF
  |
  v
Reverse Proxy / API Gateway
  |
  v
Express API (Rate Limit + Validation + Timeout)
  |                     |
  v                     v
Redis               PostgreSQL
(Shared Limits,     (Query Limits,
 Cache)              Connection Pool)
```

## 9. Important HTTP Status Codes

| Status Code | Meaning             |
| ----------- | ------------------- |
| 408         | Request Timeout     |
| 413         | Content Too Large   |
| 429         | Too Many Requests   |
| 503         | Service Unavailable |
| 504         | Gateway Timeout     |

## 10. Summary

- DoS ka primary objective kisi service ki availability disrupt karna hai.
- DDoS mein multiple distributed sources involved hote hain.
- Application-level DoS network bandwidth exhaust kiye bina bhi ho sakta hai.
- Rate limiting, request size limits, timeouts, query optimization aur concurrency limits application protection ke important parts hain.
- Large-scale DDoS ke liye upstream network-level protection bhi zaroori ho sakti hai.
- Security aur load testing sirf apne ya explicitly authorized environments par controlled limits ke saath karein.

## References

- OWASP Denial of Service Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html
- Express Rate Limit documentation: https://express-rate-limit.mintlify.app/
- Node.js HTTP documentation: https://nodejs.org/api/http.html
