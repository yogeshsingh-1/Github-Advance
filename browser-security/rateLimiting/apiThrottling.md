# API Throttling ->

API Throttling: API Throttling ek technique hai jisme hum incoming requests ki processing rate ko control karte hain, taaki server overload na ho aur resources efficiently utilize ho sakein.

Important: Humein request ko process karne ke baad response rokne ke bajaye, request ki processing se pehle throttling lagani chahiye. Otherwise, server resources already consume ho chuke honge aur throttling ka main purpose hi khatam ho jayega.

## 1. What is API Throttling?

API throttling is a technique used to control the rate at which clients can make requests to an API. It protects the server from excessive traffic and helps distribute resources fairly among clients.

Depending on the implementation, requests exceeding the configured limit may be rejected, delayed, or queued.

**Example:** An API allows a maximum of 100 requests per minute per user. When a user exceeds the limit, the API can return `429 Too Many Requests` until more capacity becomes available.

## 2. Why do we use API Throttling?

- Prevent API abuse and excessive requests.
- Reduce server, database, and CPU overload.
- Maintain API availability and response times.
- Ensure fair resource usage among users and tenants.
- Control infrastructure costs and third-party API usage.
- Reduce the impact of application-layer denial-of-service traffic.

> Throttling alone cannot prevent every DoS or DDoS attack. Network-level protection, load balancers, reverse proxies and other security controls are also important.

## 3. How does API Throttling work?

```text
Client Request
      |
      v
API Gateway / Throttling Middleware
      |
      v
Check available request capacity
      |
      +-- Capacity available --> Process request --> Response
      |
      +-- Limit exceeded ------> 429 Too Many Requests
                                 or bounded queue (if appropriate)
```

The throttling mechanism identifies the client, checks the configured limit, and decides whether the request should be processed.

Client identification can be based on:

- IP address
- Authenticated user ID
- API key
- Tenant or company ID
- API endpoint
- A combination of these values

## 4. API Throttling vs Rate Limiting vs Debouncing

| Feature         | API Throttling                           | Rate Limiting                           | Debouncing                                     |
| --------------- | ---------------------------------------- | --------------------------------------- | ---------------------------------------------- |
| Purpose         | Control traffic and resource consumption | Enforce a request quota over time       | Avoid repeated execution during rapid events   |
| Behavior        | Reject, delay or queue excess requests   | Commonly reject requests over the quota | Execute after events stop for a defined period |
| Common location | API gateway, backend, worker             | API gateway or backend                  | Frontend, event handlers                       |
| Example         | Control processing at 10 requests/sec    | Allow 100 requests/minute               | Search after typing stops for 300 ms           |

Rate limiting and throttling are often used interchangeably in API documentation. Rate limiting can be considered one way to implement throttling; throttling does not necessarily mean delaying every extra request.

## 5. API Throttling Strategies

| Strategy                  | How it works                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Fixed Window              | Counts requests within a fixed time window and resets the counter when the next window begins.                       |
| Sliding Window Log        | Stores request timestamps and counts requests within the most recent time interval.                                  |
| Sliding Window Counter    | Estimates the rolling request count using current and previous windows.                                              |
| Token Bucket              | Replenishes tokens at a fixed rate; requests consume tokens, allowing controlled bursts.                             |
| Leaky Bucket              | Processes queued requests at a controlled rate, with a bounded queue, or meters requests and rejects excess traffic. |
| Concurrency Limiting      | Limits the number of requests or jobs being processed simultaneously.                                                |
| Distributed Rate Limiting | Shares limit state across server instances, commonly using Redis; it can implement several of the algorithms above.  |

### Token Bucket example

- Bucket capacity: 10 tokens.
- Refill rate: 2 tokens per second.
- Each request consumes 1 token.
- With a full bucket, 10 requests may be accepted immediately.
- Once empty, requests are rejected or queued according to the policy until tokens become available.

This permits short bursts while controlling the sustained request rate.

### Concurrency Limiting example

If an export API allows only 2 simultaneous exports per tenant, the third export is rejected or placed in a bounded job queue until capacity becomes available.

Concurrency limiting controls simultaneous work, not the number of requests per minute. It is useful for PDF generation, reports, exports and heavy database operations.

## 6. HTTP Response for Throttled Requests

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Retry-After: 30
```

```json
{
  "message": "Too many requests. Please try again later."
}
```

- `429 Too Many Requests`: The client exceeded an applicable request limit.
- `Retry-After: 30`: The client should wait at least 30 seconds before retrying. The value must reflect the actual retry policy.
- `503 Service Unavailable`: May be more appropriate when the whole service is temporarily overloaded, rather than a specific client exceeding a quota.

Clients should respect `Retry-After` and use exponential backoff with jitter when appropriate. Avoid blindly retrying non-idempotent operations such as payment creation.

## 7. API Throttling in Node.js and Express

Install the rate limiter middleware:

```bash
npm install express-rate-limit
```

```javascript
import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);
app.use(express.json());

app.get("/api/products", (req, res) => {
  res.json({ message: "Products fetched successfully." });
});

app.listen(3000);
```

The example uses the `express-rate-limit` API with its built-in client IP identification and in-memory store. It allows 100 requests per one-minute window per client key.

The in-memory store is suitable for learning and single-instance examples. It does not share counters across processes or servers and loses state on restart. Configure Express `trust proxy` to match the actual trusted proxy topology when deploying behind a proxy; do not blindly trust arbitrary forwarded IP headers.

## 8. Distributed API Throttling Using Redis

When multiple backend instances handle requests, separate in-memory counters cannot enforce a consistent global quota.

```text
                 Clients
                    |
          Load Balancer / Gateway
             /       |       \
        Node 1     Node 2    Node 3
             \       |       /
               Shared Redis
```

Example Redis key naming:

```text
rate:user:123
rate:tenant:456
rate:login:ip:<normalized-ip>
rate:tenant:456:report
```

Redis stores shared limit state with expiration where appropriate. Use a compatible distributed rate-limit store or an atomic Redis operation/script to update counters and expiry safely; separate non-atomic operations can introduce race conditions.

For production, define what happens if Redis becomes unavailable. Security-sensitive endpoints may need to fail closed, whereas other endpoints might use a carefully bounded fallback to preserve availability.

## 9. Suggested Throttling Policy for a Multi-Tenant ERP

The following values are illustrative starting points, not universal production limits. Adjust them using load testing, normal usage patterns and infrastructure capacity.

| API                      | Example limit           | Scope                                      |
| ------------------------ | ----------------------- | ------------------------------------------ |
| Login                    | 5 attempts / 15 minutes | IP and account (independent limits)        |
| General API              | 100 requests / minute   | Authenticated user                         |
| Create or update invoice | 30 requests / minute    | Authenticated user                         |
| Report generation        | 10 requests / minute    | Tenant                                     |
| PDF / Excel export       | 2 concurrent jobs       | Tenant                                     |
| OTP generation           | 3 requests / 5 minutes  | Account or destination, plus IP safeguards |

For an ERP, combine user-level and tenant-level quotas so that one company cannot consume all shared resources. Derive tenant and user identifiers from validated authentication and authorization context, not unverified client headers.

## 10. Production Architecture

```text
Client
  |
CDN / WAF / API Gateway
  |  Coarse IP and traffic limits
Load Balancer / Reverse Proxy
  |
Express Backend
  |  Authentication
  |  User / Tenant / Endpoint throttling
  |  Authorization
  |
Controller -> Service -> Repository -> PostgreSQL
                 |
           Bounded Job Queue / Workers (heavy tasks)

Shared Redis: distributed throttling state
```

Use a lightweight pre-authentication limiter for incoming traffic, followed by authenticated limits for user- and tenant-specific policies. Apply authorization before business operations or any use of tenant resources that requires it.

## 11. Production Best Practices

- Use different limits for authentication, normal CRUD APIs and expensive endpoints.
- Return HTTP 429 with useful retry information when a client quota is exceeded.
- Use Redis or gateway-managed state when running multiple backend instances.
- Use bounded queues and request timeouts; do not keep unlimited HTTP requests waiting in memory.
- Use concurrency limits for resource-intensive operations.
- Combine IP, user, tenant and endpoint limits where appropriate.
- Do not use throttling as a replacement for authentication or authorization.
- Monitor request rates, rejected requests, queue sizes, latency and resource consumption.
- Use a reverse proxy, WAF or managed DDoS protection for additional protection.
- Load test before selecting final limits and alert on abnormal rejection rates.

## 12. Summary

API throttling controls the rate or concurrency of API traffic to protect resources and maintain stable performance. Rate limiting is a common throttling mechanism. For a scalable Node.js ERP backend, a practical approach is layered gateway limits, Express middleware, shared Redis state, and separate concurrency limits for expensive operations.
