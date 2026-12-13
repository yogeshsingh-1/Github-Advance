# HTTP Security Headers – Hinglish Guide

# Verify your website - https://securityheaders.com

## 1. Security Headers kya hote hain?

HTTP Security Headers browser ko instructions dete hain ki website ke resources, scripts, cookies, cross-origin requests aur sensitive information ko kaise handle karna hai. Ye XSS, clickjacking, information leakage aur kuch anya browser-based attacks ke risk ko reduce karte hain.

## 2. Important Security Headers

| Header | Purpose | Priority |
|---|---|---|
| Content-Security-Policy (CSP) | Unauthorized scripts aur resources ko restrict karna | High |
| Strict-Transport-Security (HSTS) | Future browser connections ko HTTPS par force karna | High |
| X-Frame-Options | Clickjacking se protection | High |
| X-Content-Type-Options | MIME sniffing ko restrict karna | High |
| Access-Control-Allow-Origin | Cross-origin response access control karna | High |
| Referrer-Policy | Referrer information leakage control karna | High |
| Permissions-Policy | Camera, microphone aur location access restrict karna | High |
| Set-Cookie | Cookie aur session security | High |
| Cache-Control | Sensitive response caching control karna | High |
| Cross-Origin-Resource-Policy (CORP) | Cross-origin no-cors resource loading restrict karna | Medium |
| Cross-Origin-Opener-Policy (COOP) | Cross-origin window isolation | Medium |
| Cross-Origin-Embedder-Policy (COEP) | Cross-origin embedded resources ke rules | Medium |
| Content-Security-Policy-Report-Only | CSP violations ko bina block kiye monitor karna | Medium |
| Clear-Site-Data | Browser ka site data clear karna | Medium |

## 3. Content-Security-Policy (CSP)

Browser ko batata hai ki scripts, styles, images, frames aur connections kin sources se allowed hain. XSS ke against defense-in-depth provide karta hai.

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

- `default-src`: fallback resource policy.
- `script-src`: JavaScript sources control karta hai.
- `connect-src`: fetch, XHR, WebSocket jaise connections control karta hai.
- `frame-src`: website kin frames ko load kar sakti hai.
- `frame-ancestors`: kaun hamari website ko frame mein embed kar sakta hai.
- Nonce aur hash se specific scripts allow kar sakte hain.

CSP input validation aur context-aware output encoding ka replacement nahi hai.

## 4. Strict-Transport-Security (HSTS)

Browser ko instruct karta hai ki specified duration tak domain ko HTTPS se access kare.

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

- `max-age`: seconds mein duration (yahaan 1 year).
- `includeSubDomains`: subdomains par bhi policy apply hoti hai.
- `preload`: preload list ke liye opt-in signal; separate submission aur requirements hoti hain.

HSTS HTTPS response par hi accept hota hai. First visit par protection guaranteed nahi hoti jab tak browser policy already na jaanta ho. Long duration aur subdomains enable karne se pehle HTTPS readiness verify karo.

## 5. X-Frame-Options

Website ko iframe mein embed karne par restriction lagata hai, jisse clickjacking ka risk reduce hota hai.

```http
X-Frame-Options: DENY
```

- `DENY`: kisi bhi origin ko framing allowed nahi.
- `SAMEORIGIN`: same-origin framing allowed hai.

Modern browsers mein CSP `frame-ancestors` zyada flexible hai. Dono policies consistent rakho.

## 6. X-Content-Type-Options

Browser ko declared Content-Type follow karne ka instruction deta hai. `nosniff` incorrect MIME type wali script aur stylesheet loading ko block karne mein madad karta hai.

```http
X-Content-Type-Options: nosniff
```

Server par correct `Content-Type` bhi set hona chahiye.

## 7. CORS Headers

Cross-Origin Resource Sharing browser ko batata hai ki doosre origin ka JavaScript response access kar sakta hai ya nahi.

```http
Access-Control-Allow-Origin: https://frontend.example.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
Vary: Origin
```

- `Access-Control-Allow-Origin`: allowed origin.
- `Access-Control-Allow-Methods`: preflight mein allowed methods.
- `Access-Control-Allow-Headers`: preflight mein allowed request headers.
- `Access-Control-Allow-Credentials`: credentialed CORS response access allow karta hai.
- `Access-Control-Expose-Headers`: additional response headers JS ko readable banata hai.
- `Access-Control-Max-Age`: preflight result caching duration.

Credentialed CORS ke saath `Access-Control-Allow-Origin: *` use nahi kar sakte. Dynamic origin response mein `Vary: Origin` rakho. CORS authentication, authorization ya CSRF protection ka replacement nahi hai; ye har cross-origin request ko server tak pahunchne se nahi rokta.

## 8. Referrer-Policy

Control karta hai ki navigation ya resource requests ke saath kitni referrer information send hogi.

```http
Referrer-Policy: strict-origin-when-cross-origin
```

- `no-referrer`: referrer send nahi hota.
- `same-origin`: sirf same-origin requests par send hota hai.
- `strict-origin-when-cross-origin`: same-origin par full referrer (applicable browser rules ke under), cross-origin par origin only, HTTPS se HTTP downgrade par none.

## 9. Permissions-Policy

Browser features ko document aur embedded frames ke liye restrict karta hai.

```http
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

`()` ka matlab specified feature kisi origin ko allowed nahi hai. Feature allow hone ka matlab ye nahi ki user permission automatically grant ho gayi.

## 10. Set-Cookie Security

```http
Set-Cookie: sessionId=opaque-session-token; HttpOnly; Secure; SameSite=Lax; Path=/
```

- `HttpOnly`: JavaScript ko cookie directly read karne se rokta hai.
- `Secure`: cookie normally HTTPS connections par send hoti hai.
- `SameSite=Strict`: cross-site requests mein cookie send nahi hoti.
- `SameSite=Lax`: same-site requests aur eligible cross-site top-level safe-method navigations mein cookie send ho sakti hai.
- `SameSite=None`: cross-site cookie use allow karta hai; `Secure` required hai, aur browser privacy restrictions phir bhi apply ho sakti hain.
- `Max-Age` / `Expires`: expiry control.
- `Domain` omit karne par host-only cookie hoti hai.

HttpOnly XSS ko prevent nahi karta; injected JS authenticated requests phir bhi kar sakta hai. State-changing endpoints ke liye appropriate CSRF protection bhi rakho.

## 11. Cache-Control

Sensitive API responses ko browser aur intermediary caches mein store hone se restrict karta hai.

```http
Cache-Control: no-store
```

- `no-store`: cache response store na kare.
- `no-cache`: stored response reuse karne se pehle revalidation required.
- `private`: shared cache mein store nahi hona chahiye.

Har static resource par `no-store` lagana zaroori nahi hai. Public assets ko cache karna performance ke liye useful hai.

## 12. Cross-Origin-Resource-Policy (CORP)

Control karta hai ki doosre origins ke documents resource ko `no-cors` mode mein load kar sakte hain ya nahi.

```http
Cross-Origin-Resource-Policy: same-origin
```

Values: `same-origin`, `same-site`, `cross-origin`.

## 13. Cross-Origin-Opener-Policy (COOP)

Top-level documents ko alag browsing context groups mein isolate karne mein help karta hai.

```http
Cross-Origin-Opener-Policy: same-origin
```

OAuth aur payment popup flows par impact ho sakta hai. Requirements ke according policy select aur test karo.

## 14. Cross-Origin-Embedder-Policy (COEP)

Cross-origin embedded resources ke liye explicit permission requirements impose karta hai.

```http
Cross-Origin-Embedder-Policy: require-corp
```

- `require-corp`: cross-origin resources ke liye suitable CORP ya CORS permission required hoti hai.
- `credentialless`: cross-origin no-cors requests se credentials omit karta hai; CORS-mode requests ke rules alag hain.

COOP `same-origin` aur suitable COEP policy, secure context aur baaki applicable requirements ke saath cross-origin isolation enable kar sakte hain. Third-party images, scripts aur integrations test karna zaroori hai.

## 15. Content-Security-Policy-Report-Only

CSP policy ko enforce kiye bina violations monitor karne ke liye use hota hai.

```http
Reporting-Endpoints: csp="https://example.com/csp-report"
Content-Security-Policy-Report-Only: default-src 'self'; report-to csp
```

Browser support vary kar sakta hai; legacy `report-uri` fallback bhi available hai. Reporting endpoint ko untrusted input ki tarah handle karo.

## 16. Clear-Site-Data

Browser ko site se associated selected data clear karne ka instruction deta hai. Logout flows mein useful ho sakta hai.

```http
Clear-Site-Data: "cache", "cookies", "storage"
```

Cookie clearing ka scope related subdomains tak affect kar sakta hai. Server-side session invalidation phir bhi required hai.

## 17. Express mein manually implement karna

```javascript
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  });
  next();
});

app.get('/profile', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ message: 'Example response' });
});

app.listen(3000);
```

Ye learning example hai, complete production security configuration nahi. Production HTTPS par HSTS separately configure karo. CSP aur other policies ko frontend requirements ke according customize karo.

## 18. Helmet.js

```bash
npm install helmet
```

```javascript
import express from 'express';
import helmet from 'helmet';

const app = express();
app.use(helmet());
app.listen(3000);
```

Helmet kai common security headers automatically configure karta hai. CORS, cookie security, route-specific caching aur Permissions-Policy jaise requirements separately configure karo. Helmet ke defaults version ke according check karo; production policies ko blindly copy mat karo.

## 19. Deprecated / legacy headers

- `X-XSS-Protection`: obsolete browser XSS filter; modern CSP ko prefer karo. Legacy behavior avoid karne ke liye `X-XSS-Protection: 0` use kiya ja sakta hai.
- `Feature-Policy`: Permissions-Policy ka predecessor.
- `Public-Key-Pins` (HPKP): obsolete; use mat karo.

## 20. Learning Roadmap

- [ ] CSP and CSP Report-Only
- [ ] X-Frame-Options and Clickjacking
- [ ] CORS and Preflight Requests
- [ ] Cookie Security and CSRF
- [ ] HSTS and HTTPS
- [ ] MIME Sniffing and X-Content-Type-Options
- [ ] Referrer-Policy
- [ ] Permissions-Policy
- [ ] Cache-Control
- [ ] CORP, COOP and COEP
- [ ] Clear-Site-Data
- [ ] Helmet.js

## 21. Headers ko test kaise karein?

Chrome DevTools > Network > Request select karo > Headers > Response Headers.

Windows terminal se:

```bash
curl.exe -I http://localhost:3000/
```

Browser Console mein CSP, CORS aur resource-blocking errors inspect karo. Apne local test application mein ek-ek policy ka behavior verify karo.

## References

- [MDN HTTP Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers)
- [OWASP HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [Helmet.js Documentation](https://helmetjs.github.io/)

> Security headers defense-in-depth ka part hain. Authentication, authorization, input validation, parameterized SQL, CSRF protection, TLS aur rate limiting bhi zaroori hain.
