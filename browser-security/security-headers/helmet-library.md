## Helmet (helmet on npm) is a Node.js middleware that helps secure web apps—especially Express—by setting and removing HTTP response headers to mitigate risks like XSS, clickjacking, and MIME-type sniffing.

npm install helmet

# Helmet.js – Important Security Headers (Hinglish)

## 1. Helmet.js kya hai?

Helmet ek Node.js middleware package hai jo Express application ke HTTP response par security headers configure karta hai. Browser in headers ki policies enforce karta hai. Helmet complete security solution nahi hai.

## 2. Installation aur basic usage

```bash
npm install helmet
npm ls helmet
```

```ts
import express from "express";
import helmet from "helmet";

const app = express();
app.use(helmet());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(3000);
```

Helmet ko routes aur static files se pehle register karo. TypeScript types package mein included hain. Alag `@types/helmet` generally required nahi hai.

## 3. Important Helmet options aur defaults

Neeche current official documentation ke defaults hain; installed version mein `npm ls helmet` se version check karo.

| Helmet option | HTTP header / default | Kyu use hota hai? |
|---|---|---|
| `contentSecurityPolicy` | CSP policy | Scripts, frames aur doosre resources restrict karna |
| `strictTransportSecurity` | `max-age=31536000; includeSubDomains` | Browser ko HTTPS par rakhna |
| `xFrameOptions` | `SAMEORIGIN` | Unauthorized framing restrict karna |
| `xContentTypeOptions` | `nosniff` | MIME sniffing restrict karna |
| `referrerPolicy` | `no-referrer` | Referrer leakage reduce karna |
| `crossOriginResourcePolicy` | `same-origin` | Cross-origin no-CORS resource loading restrict karna |
| `crossOriginOpenerPolicy` | `same-origin` | Window/opener isolation |
| `crossOriginEmbedderPolicy` | Default mein off | Embedded cross-origin resources par policy enforce karna |
| `originAgentCluster` | `?1` | Origin-keyed agent clustering request karna |
| `xDnsPrefetchControl` | `off` | DNS prefetching control karna |
| `xDownloadOptions` | `noopen` | Legacy IE download protection |
| `xPermittedCrossDomainPolicies` | `none` | Legacy Adobe cross-domain policies restrict karna |
| `xPoweredBy` | Header remove | Framework information exposure kam karna |
| `xXssProtection` | `0` | Obsolete browser XSS filter disable karna |

`helmet()` default mein 13 response headers set karta hai aur `X-Powered-By` remove karta hai. COEP opt-in hai.

## 4. Content-Security-Policy (CSP)

CSP browser ko batata hai ki document kin sources se resources load ya connections initiate kar sakta hai. Ye XSS ke impact ko reduce karta hai, lekin safe rendering ka replacement nahi hai.

```ts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      scriptSrcAttr: ["'none'"],
      connectSrc: ["'self'", "https://api.erp365.in"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"]
    }
  }
}));
```

Ye **HTML serve karne wale server** ka example hai, API-only server ka nahi.

| Directive | Behaviour |
|---|---|
| `defaultSrc` | Applicable fetch directives ka fallback |
| `scriptSrc` | JavaScript sources |
| `scriptSrcAttr` | Inline event handlers |
| `styleSrc` | CSS sources |
| `imgSrc` | Image sources |
| `fontSrc` | Font sources |
| `connectSrc` | Fetch, Axios, WebSocket jaise connections |
| `frameSrc` | Page ke andar allowed frames |
| `frameAncestors` | Kaun page ko embed kar sakta hai |
| `formAction` | Allowed form submission targets |
| `objectSrc` | Object/embed resources |
| `baseUri` | HTML base URL restriction |
| `upgradeInsecureRequests` | Insecure resource requests ko HTTPS par upgrade karna |

Important:

- Custom directives default policy mein merge hoti hain. `useDefaults: false` se default merging disable hoti hai; bina need ise mat karo.
- Default policy inspect karne ke liye `helmet.contentSecurityPolicy.getDefaultDirectives()` use karo.
- Default `style-src` inline styles allow karta hai; stricter CSS policy app compatibility test karke lagao.
- `script-src` mein unnecessary `unsafe-inline` / `unsafe-eval` avoid karo. Required inline scripts ke liye nonce/hash strategy use karo.
- CSP report-only se rollout test kar sakte ho, lekin ye enforce nahi karta. Existing enforced policy ko replace mat karo.

```ts
// Proposed policy ko monitor karne ke liye separate middleware example.
app.use(helmet.contentSecurityPolicy({
  reportOnly: true,
  directives: {
    scriptSrc: ["'self'"],
    styleSrc: ["'self'"],
    frameAncestors: ["'none'"]
  }
}));
```

Remote violation reports ke liye reporting endpoint aur appropriate CSP reporting directive separately configure karna hota hai.

## 5. HSTS (Strict-Transport-Security)

HTTPS response se browser future HTTP access ko HTTPS mein upgrade karna yaad rakhta hai. First visit ko protect karne ke liye normal HTTP-to-HTTPS redirect bhi configure karo; preload ka decision carefully lo.

```ts
app.use(helmet({
  strictTransportSecurity: {
    maxAge: 365 * 24 * 60 * 60,
    includeSubDomains: false,
    preload: false
  }
}));
```

`maxAge` seconds mein hota hai. `includeSubDomains: true` tabhi use karo jab covered subdomains HTTPS-ready hon. Parent domain se set HSTS subdomains cover kar sakta hai; API subdomain ki HSTS policy parent ko cover nahi karti. Preload flag alone browser preload list mein add nahi karta. Local HTTP development mein HSTS off rakh sakte ho.

## 6. X-Frame-Options aur X-Content-Type-Options

```ts
app.use(helmet({
  xFrameOptions: { action: "deny" },
  xContentTypeOptions: true
}));
```

- `DENY`: page framing disallow karta hai. `SAMEORIGIN`: same-origin framing allow karta hai.
- Modern CSP `frame-ancestors` more flexible hai; dono policies consistent rakho.
- `nosniff`: browser ko response ke declared MIME type ka respect karne mein help karta hai, especially scripts/styles. Correct `Content-Type` bhi set karo.

## 7. CORP, COOP aur COEP

```ts
app.use(helmet({
  crossOriginResourcePolicy: { policy: "same-origin" },
  crossOriginOpenerPolicy: { policy: "same-origin" },
  crossOriginEmbedderPolicy: false
}));
```

| Policy | Meaning |
|---|---|
| CORP `same-origin` | Cross-origin no-CORS use restrict |
| CORP `same-site` | Same-site no-CORS resource use allow |
| CORP `cross-origin` | Cross-origin resource use permit (authentication ka replacement nahi) |
| COOP `same-origin` | Cross-origin opener relationships isolate |
| COOP `same-origin-allow-popups` | Kuch popup integrations ke liye compatibility |
| COEP `require-corp` | Cross-origin embedded resources ko CORS/CORP permission chahiye |
| COEP `credentialless` | Eligible cross-origin no-CORS requests credentials ke bina load kar sakti hain |

COOP + compatible COEP secure contexts mein cross-origin isolation enable karne mein help karte hain. OAuth popup, PDF previews, images aur external widgets test karo. CORP normal CORS-approved fetch ko blanket block nahi karta. CORP ko CORS ke substitute ki tarah use mat karo.

## 8. Referrer, legacy headers aur framework disclosure

```ts
app.use(helmet({
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  xDnsPrefetchControl: { allow: false }
}));
```

Referrer policy outgoing requests mein URL information limit karti hai; sensitive secrets URLs mein waise bhi mat rakho. Helmet ka `X-XSS-Protection: 0` intentional hai: modern XSS protection ke liye CSP aur safe output handling par rely karo. Framework header remove karne se software vulnerabilities fix nahi hoti. `X-Download-Options` aur `X-Permitted-Cross-Domain-Policies` legacy clients ke liye hain.

## 9. ERP365 ke liye backend configuration (Express + TypeScript)

Assumption: frontend `https://erp365.in` par aur JSON API `https://api.erp365.in` par separately hosted hain. Ye starting configuration hai, live security audit nahi.

```ts
import express from "express";
import helmet from "helmet";
import cors from "cors";

const app = express();
const isProduction = app.get("env") === "production";
const frontendOrigin = isProduction
  ? "https://erp365.in"
  : "http://localhost:5173";

app.use(helmet({
  strictTransportSecurity: isProduction
    ? { maxAge: 31536000, includeSubDomains: false }
    : false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'none'"],
      baseUri: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null
    }
  },
  xFrameOptions: { action: "deny" },
  crossOriginResourcePolicy: { policy: "same-origin" }
}));

app.use(cors({
  origin: frontendOrigin,
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));

// Sensitive API responses ke liye cache policy.
app.use("/api/v1", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

// Authentication, CSRF, tenant validation, authorization,
// input validation aur business routes separately register karo.
```

Install `cors` separately (`npm install cors`, TypeScript ke liye `npm install -D @types/cors`). Ensure `NODE_ENV=production` production deployment mein correctly set hai. JSON-only policy ko HTML documentation, PDF/image previews ya public files ke liye route-specific adjust karo. Existing application middleware mein integrate karo; sample standalone full authentication implementation nahi hai.

API par Helmet lagane se frontend ki CSP change nahi hogi. Frontend ki document response policy uske hosting server/CDN par set karo, including `connect-src 'self' https://api.erp365.in`. Same-origin reverse proxy architecture adopt karne par `connect-src 'self'` sufficient ho sakta hai (agar external connections nahi chahiye).

## 10. Helmet kya manage nahi karta?

| Feature | Separate implementation |
|---|---|
| CORS | `cors` package / gateway |
| Permissions-Policy | `res.setHeader()` / frontend hosting |
| Cache-Control | Response-specific middleware |
| Secure cookies | Express `res.cookie()` options |
| Authentication / Authorization | Session/JWT verification, RBAC, tenant isolation |
| CSRF | CSRF token / validated origin policy as appropriate |
| SQL Injection | Parameterized queries |
| XSS | Safe output rendering, sanitization where needed |
| Rate limiting / DDoS | Rate limiter, WAF, network edge protection |

Cookie example for existing authenticated HTTPS response:

```ts
res.cookie("__Host-session", sessionToken, {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/"
});
```

`sessionToken` valid server-generated session credential hai. `__Host-` cookie mein `Domain` attribute nahi dena. Same-site subdomains ke beech credentialed cross-origin API calls ke liye frontend mein `credentials: "include"` (Fetch) ya `withCredentials: true` (Axios) required hai. SameSite alone complete CSRF protection nahi hai.

## 11. Testing checklist

Apne local ya authorized staging environment mein test karo:

```bash
curl -I http://localhost:3000/health
```

- [ ] Helmet headers actual response mein present hain.
- [ ] Browser DevTools → Network → Document → Response Headers mein frontend CSP verify hai.
- [ ] API JSON response ke headers separately verify hain.
- [ ] Login, OAuth, PDF preview, images, fonts aur uploads correctly work karte hain.
- [ ] Browser console mein unexpected CSP/CORS errors nahi hain.
- [ ] Error responses bhi appropriate headers return karte hain.
- [ ] Reverse proxy/CDN conflicting duplicate headers inject nahi kar raha.
- [ ] Production HTTPS aur HSTS scope verify hai.
- [ ] CORS allowed origins explicit hain; CSRF aur tenant authorization separately tested hain.

## 12. Learning priority

1. CSP and XSS mitigation
2. HSTS and HTTPS
3. X-Frame-Options / frame-ancestors
4. MIME sniffing
5. CORP, COOP, COEP vs CORS
6. Referrer-Policy
7. Production configuration and browser verification

## References

- Official Helmet docs: https://helmet.js.org/
- npm package: https://www.npmjs.com/package/helmet
- Express production security: https://expressjs.com/en/advanced/best-practice-security.html

Defaults and option names checked against official Helmet documentation on 14 December 2026. Examples are illustrative and have not been executed against ERP365. Verify your installed version and staging behaviour before deployment.
