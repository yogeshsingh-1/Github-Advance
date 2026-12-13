# Frontend & Backend Hosting Architecture

## 1. Approach: Same Site, Separate Origins

Is approach mein frontend aur backend ko same registered domain ke andar alag hostnames par host kiya jata hai. Dono applications independently deploy ho sakti hain.

ERP example:

```text
                  erp365.in (registered domain)
                         /           \
                        /             \
             https://erp365.in    https://api.erp365.in
               React Frontend       Express Backend
               Hosting Server 1     Hosting Server 2
                                           |
                                    Private PostgreSQL
                                    Private Redis
```

Is architecture ko **Same-Site, Cross-Origin Architecture** ya **Subdomain-Based Frontend and API Architecture** kaha ja sakta hai. Ye descriptive names hain, kisi single formal architecture standard ka naam nahi.

## 2. Domain, Site aur Origin

- **Domain:** `erp365.in`
- **Subdomain:** `api.erp365.in`
- **Origin:** Scheme + hostname + port.
- **Site:** Scheme + registrable domain (modern schemeful same-site rules ke according).

| Property | Frontend | Backend |
|---|---|---|
| URL | `https://erp365.in` | `https://api.erp365.in` |
| Scheme | HTTPS | HTTPS |
| Hostname | erp365.in | api.erp365.in |
| Default port | 443 | 443 |
| Registrable domain | erp365.in | erp365.in |

Dono **same-site** hain, kyunki scheme aur registrable domain same hain. Lekin **cross-origin** hain, kyunki hostname different hai. Hosting server ya IP address se browser ka origin determine nahi hota.

## 3. Why do we use this approach?

### Independent deployment

Frontend mein changes hone par backend ko redeploy karna zaroori nahi. Dono applications ki release process independent ho sakti hai.

### Independent scaling

Frontend ki static files CDN se serve ho sakti hain. Backend APIs ko CPU, memory, database connections aur traffic requirements ke according scale kar sakte hain.

### Browser origin isolation

Same-Origin Policy ke according frontend aur backend alag origins hain. Browser cross-origin response access ko restrict karta hai jab tak backend appropriate CORS permissions na de. Local storage bhi origin-specific hoti hai.

Origin isolation ka matlab complete security isolation nahi hai. Frontend mein XSS hone par malicious script allowed API requests user ke session se kar sakti hai.

### Secure cookie management

Frontend aur backend same-site hone ki wajah se `SameSite=Strict` ya `Lax` cookies normal same-site API requests mein use ki ja sakti hain. Cross-origin fetch mein credentials explicitly enable karne hote hain. Cookie ko sirf API hostname tak scope kar sakte hain.

### Separate security policies

React HTML response ki CSP aur document security policies frontend hosting server par configure hoti hain. Express backend API response access, authentication, authorization, rate limiting aur sensitive data protection manage karta hai.

### Maintainability

Frontend aur backend ki responsibilities separate rehti hain. Logging, deployment, configuration aur monitoring independently manage ki ja sakti hai.

## 4. Request flow

```text
Browser -- HTTPS --> Frontend hosting (React HTML, JS, CSS)
Browser -- HTTPS --> API hosting (Express JSON responses)
                           |
                    Authentication
                           |
                    CSRF validation (where applicable)
                           |
                    Tenant and company access validation
                           |
                    Resource-level authorization
                           |
                    Business logic / PostgreSQL / Redis
```

Browser frontend se HTML load karta hai. React API request bhejta hai. API browser ko CORS response headers deti hai aur request ko independently authenticate aur authorize karti hai.

## 5. Frontend configuration

React ka `index.html` serve karne wale hosting server par security headers set karo. Example starting policy:

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; connect-src 'self' https://api.erp365.in; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000
```

`connect-src` specify karta hai ki React page kin origins par Fetch, Axios aur similar connections kar sakta hai. Ye API authentication ka replacement nahi hai.

CSP ko fonts, images, styles, WebSockets aur third-party integrations ke according adjust karo. Pehle staging aur `Content-Security-Policy-Report-Only` mein test karna useful hai. HSTS tab enable karo jab HTTPS reliably configured ho.

## 6. Backend configuration (Express)

### CORS

```javascript
import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: "https://erp365.in",
  credentials: true,
}));

app.use(express.json({ limit: "1mb" }));
```

Ye browser ko specified frontend origin ke liye credentialed API responses read karne ki permission deta hai. Request size limit ek example hai; ERP uploads aur APIs ke actual requirements ke according limits set karo.

CORS non-browser clients ko block nahi karta aur authentication, authorization ya CSRF protection ka replacement nahi hai. Untrusted origins ko dynamically reflect mat karo. Credentialed responses ke liye wildcard origin use mat karo.

### Authentication cookie

Successful authentication ke baad:

```javascript
res.cookie("__Host-token", token, {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/",
});
```

| Option | Purpose |
|---|---|
| `httpOnly` | JavaScript se cookie directly read nahi ho sakti |
| `secure` | Cookie HTTPS connections par send hoti hai |
| `sameSite: "strict"` | Cross-site contexts mein cookie sending restrict hoti hai |
| `path: "/"` | API hostname ke sabhi paths par applicable |
| `__Host-` prefix | Secure, Path=/ aur no Domain attribute enforce karta hai |

`Domain` attribute omit karo, jisse cookie host-only rahe. `SameSite=Strict` external login/navigation flows ko affect kar sakta hai; application ke authentication flow ke according test karo. Session/token expiry, revocation aur logout separately implement karo.

### React API request

```javascript
const response = await fetch("https://api.erp365.in/api/v1/company", {
  credentials: "include",
});
```

Axios equivalent:

```javascript
const response = await axios.get(
  "https://api.erp365.in/api/v1/company",
  { withCredentials: true }
);
```

## 7. Security precautions

- State-changing requests par CSRF protection rakho: trusted Origin validation aur appropriate CSRF token strategy. Same-site sibling subdomains ko automatically trusted mat samjho.
- Har protected API par authentication, tenant/company membership aur resource-level authorization verify karo.
- PostgreSQL aur Redis ko private network mein rakho, public internet par directly expose mat karo.
- Frontend aur API dono par HTTPS use karo; sensitive API responses ke liye suitable cache policy rakho.
- CDN/WAF, rate limiting, request limits aur monitoring ko requirements ke according configure karo.
- Staging aur development origins ko production CORS allowlist mein unnecessarily include mat karo.
- Unused subdomains aur DNS records ko maintain karo; third-party/untrusted content ko same-site subdomains par host karne ke risks consider karo.

## 8. Comparison with other approaches

| Feature | Same Origin | Same Site, Separate Origins | Different Sites |
|---|---|---|---|
| Example | erp365.in + erp365.in/api | erp365.in + api.erp365.in | erp365.in + erp365api.com |
| CORS for frontend API calls | Not required | Required | Required |
| SameSite Strict cookies for normal frontend API calls | Supported | Supported with credentials | Not supported |
| Browser origin isolation | No | Yes | Yes |
| Independent deployment | Possible via reverse proxy | Yes | Yes |
| Cookie-based authentication complexity | Low | Moderate | Higher |

### Same-origin approach

Reverse proxy se frontend aur API ko ek public origin par expose kar sakte hain, jabki actual servers separate ho sakte hain. Isse CORS complexity kam hoti hai. First-party web applications ke liye ye bhi strong, simple option hai.

### Completely different sites

Cross-site cookie-based API authentication mein generally `SameSite=None; Secure` chahiye aur browser ki third-party cookie policies se compatibility problems ho sakti hain. Stronger site separation useful ho sakta hai jab untrusted content isolate karna ho, lekin authentication architecture accordingly design karna padta hai.

## 9. Final recommendation for ERP365

Existing `https://erp365.in` + `https://api.erp365.in` architecture retain karna reasonable hai. Same-site cookie behaviour, independent deployment aur separate browser origins ka balance milta hai. Agar future mein CORS complexity reduce karna priority ho, same-origin reverse proxy bhi consider kar sakte ho.

Domain structure alone application ko secure nahi banata. Actual security authentication, authorization, tenant isolation, CSRF protection, input validation aur secure infrastructure se aati hai.

**Scope:** Ye explanation provided architecture diagram aur described deployment par based hai. Live ERP hosting configuration ya security ka audit nahi kiya gaya hai. Code examples starting configurations hain, complete production security implementation nahi.
