# DDoS Attack (Distributed Denial of Service)

## 1. DDoS Attack Kya Hai?

DDoS ka full form **Distributed Denial of Service** hai.

DDoS ek cyber attack hai jisme multiple devices ya systems se kisi server, application ya network par itna traffic aata hai ki uske resources exhaust ho jaate hain aur genuine users service ko access nahi kar paate.

Is attack ka main objective **availability** ko disrupt karna hota hai. Zaroori nahi ki attacker data steal bhi kare.

## 2. DDoS Attack Kaise Kaam Karta Hai?

- Attacker multiple systems ka use karta hai. Inmein compromised devices ka network (botnet) bhi ho sakta hai.
- Target server ya network par excessive traffic aata hai.
- Server ki bandwidth, CPU, memory, connections ya database resources exhaust ho sakte hain.
- Genuine users ki requests slow ho jaati hain, timeout hoti hain ya fail ho jaati hain.

```text
Multiple traffic sources ----+
Multiple traffic sources ----+----> Target Server ----> Overloaded
Multiple traffic sources ----+           ^
                                         |
                                    Genuine User
                                    (Slow / Timeout)
```

### Example

Maan lo ek server normally 1,000 requests per second process kar sakta hai. Agar uske paas 50,000 requests per second aane lagen aur upstream protection na ho, to server overload ho sakta hai.

Ye numbers sirf concept samajhne ke liye hypothetical hain. Actual capacity request complexity aur infrastructure par depend karti hai.

## 3. DoS vs DDoS Attack

| DoS | DDoS |
| --- | --- |
| Denial of Service | Distributed Denial of Service |
| Generally ek source se attack hota hai. | Multiple distributed sources se attack hota hai. |
| Ek source ko block karna comparatively aasaan ho sakta hai. | Sirf ek IP ko block karna sufficient nahi hota. |
| Service availability ko disrupt karta hai. | Service availability ko disrupt karta hai. |

## 4. Botnet Kya Hai?

Botnet compromised computers, servers, routers ya IoT devices ka network hota hai, jise attacker remotely control kar sakta hai.

DDoS attack botnet se ho sakta hai, lekin har DDoS attack ke liye botnet hona zaroori nahi hai.

## 5. Types of DDoS Attacks

### 5.1 Volumetric Attack

Is attack mein network bandwidth ko excessive traffic se saturate kiya jaata hai.

- Target: Network bandwidth
- Examples: UDP Flood, DNS Amplification
- Protection: Upstream DDoS mitigation, traffic scrubbing aur distributed network infrastructure.

### 5.2 Protocol Attack

Is attack mein network ya transport layer aur connection-handling resources ko exhaust kiya jaata hai.

- Target: Network stack, connection tables, firewalls aur load balancers
- Example: SYN Flood
- Protection: Network-level filtering, SYN flood mitigation aur managed DDoS protection.

### 5.3 Application Layer Attack (Layer 7)

Is attack mein application ke endpoints aur resources ko excessive ya expensive requests se overload kiya jaata hai.

- Target: Application server, API aur database
- Example: HTTP Flood
- Protection: WAF, rate limiting, caching, concurrency limits aur request timeouts.

| Attack Type | Main Target | Common Metric |
| --- | --- | --- |
| Volumetric | Bandwidth | Bits per second (bps) |
| Protocol | Network / connections | Packets per second (pps), connection count |
| Application Layer | Application resources | Requests per second (RPS), latency |

## 6. DDoS Attack Kaise Detect Karein?

- Suddenly network traffic increase hona.
- API response time increase hona.
- CPU, memory, bandwidth ya active connections ka unusually high usage.
- Database connection pool exhaust hona.
- Bahut zyada HTTP 429, 503, 504 errors ya request timeouts aana.
- Genuine users ka application access na kar pana.

**Note:** High traffic ya server slow hona hamesha DDoS attack nahi hota. Genuine traffic spike, application bug ya infrastructure failure bhi reason ho sakta hai. Normal traffic baseline aur logs ke against metrics verify karein.

## 7. DDoS Attack Se Kaise Bachein?

### 7.1 Rate Limiting

Ek IP, user, API key ya tenant ko particular time period mein limited requests allow karna.

Example: Ek API key ko 100 requests per minute allow karna. Limit exceed hone par HTTP 429 (Too Many Requests) return karna.

Common rate limiting strategies:

- Fixed Window
- Sliding Window Log
- Sliding Window Counter
- Token Bucket
- Leaky Bucket
- Concurrency Limiting (simultaneously running requests ko limit karne ki separate strategy)

Multiple application instances ke liye Redis-based distributed rate limiting use ki ja sakti hai. Counters aur expiry atomic operations se manage karna important hai.

**Limitation:** IP-based rate limiting alone DDoS ko prevent nahi kar sakti. Distributed traffic multiple IP addresses se aa sakta hai aur network bandwidth application tak pahunchne se pehle hi exhaust ho sakti hai.

### 7.2 CDN (Content Delivery Network)

CDN cached content ko edge servers se deliver karke origin server par load kam kar sakta hai. DDoS mitigation provide karne wali CDN services malicious traffic ko upstream filter bhi kar sakti hain.

### 7.3 WAF (Web Application Firewall)

WAF suspicious HTTP requests aur application-layer attack patterns ko identify aur filter karne mein help karta hai. WAF alone network-layer attacks ko stop nahi karta.

### 7.4 Load Balancer

Incoming requests ko multiple healthy application servers ke beech distribute karta hai. Isse availability improve ho sakti hai, lekin load balancing alone DDoS protection nahi hai.

### 7.5 Caching

Frequently accessed, cacheable data ko cache mein store karke database aur application server par unnecessary load kam karna.

Private ya tenant-specific responses ko appropriate cache isolation ke bina shared cache mein store nahi karna chahiye.

### 7.6 Request Timeout and Connection Limits

Slow ya unnecessarily long-running requests ko control karne ke liye header timeout, request timeout, body size limit aur connection limits configure karna.

### 7.7 Upstream DDoS Protection

Network traffic ko origin server tak pahunchne se pehle filter karna. Managed protection services ke examples hain Cloudflare DDoS Protection, AWS Shield aur Azure DDoS Protection. Features aur coverage service configuration par depend karte hain.

### 7.8 Monitoring and Alerts

Network bandwidth, RPS, error rate, latency, active connections, CPU, memory aur database pool monitor karna. Unusual activity par alert configure karna.

## 8. Node.js / Express Backend Protection Architecture

```text
Client
  |
  v
Upstream DDoS Protection / CDN
  |
  v
WAF / Reverse Proxy / Load Balancer
  |
  v
Express API
  |
  +-- Rate Limiting (IP / User / API Key / Tenant)
  +-- Authentication and Authorization
  +-- Request Size and Timeout Limits
  +-- Concurrency Limiting
  |
  v
Service Layer / Redis Cache
  |
  v
PostgreSQL Database
```

- Public endpoints ke liye IP-based limits aur authenticated endpoints ke liye user, tenant ya API-key based limits use karein.
- Express ke `trust proxy` configuration ko actual trusted proxy topology ke according configure karein, taaki client IP spoofing se limiter bypass na ho.
- Expensive endpoints, jaise reports aur exports, ke liye stricter quotas aur concurrency limits rakhein.
- Database connection pool aur query timeouts configure karein.
- Origin server ko direct public access se restrict karein, jahan architecture allow kare.
- Rate limiter ki memory growth aur Redis failure handling ka dhyan rakhein.

## 9. DDoS vs Rate Limiting

DDoS ek **attack** hai, jabki rate limiting ek **protective mechanism** hai.

Express middleware mein rate limiting application-layer traffic ko control kar sakti hai, lekin agar network bandwidth pehle hi saturate ho chuki hai, to requests middleware tak pahunch bhi nahi paayengi.

Isliye production mein application-level protection ke saath upstream network-level protection bhi zaroori ho sakti hai.

## 10. Attack Hone Par Kya Karein?

1. Traffic aur server metrics verify karein.
2. Hosting provider ya DDoS mitigation provider ko inform karein.
3. Affected endpoints identify karein aur appropriate mitigation rules enable karein.
4. Genuine users ke liye important services ko prioritize karein.
5. Logs preserve karein aur mitigation ka impact monitor karein.
6. Attack ke baad root cause aur protection gaps review karein.

Security aur load testing sirf apne ya explicitly authorized environment mein controlled limits ke saath karein.

## 11. Interview Definition

**DDoS (Distributed Denial of Service)** is a cyber attack in which multiple distributed sources generate traffic that overwhelms a target's network or application resources, making the service unavailable or degraded for legitimate users. It can be mitigated using upstream DDoS protection, WAF, rate limiting, caching, resource limits, and monitoring.

## 12. Key Takeaways

- DDoS ka main target service availability hoti hai.
- DoS aur DDoS mein main difference traffic sources ka distribution hai.
- DDoS network aur application dono levels par ho sakta hai.
- Rate limiting alone complete DDoS protection nahi hai.
- Production applications ke liye layered security approach best practice hai.
