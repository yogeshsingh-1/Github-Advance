# Content Security Policy (CSP) – Hinglish Guide

## 1. CSP kya hai?

CSP (Content Security Policy) ek browser security mechanism hai, jo web application ko Cross-Site Scripting (XSS), unauthorized resources aur clickjacking jaise attacks se protect karne mein help karta hai.

Server browser ko `Content-Security-Policy` HTTP response header ke through batata hai ki kaun se resources load ya execute karne allowed hain.

```http
Content-Security-Policy: default-src 'self'; script-src 'self';
```

Yahan `'self'` ka matlab same origin hai (same protocol, hostname aur port).

## 2. CSP kyu use karte hain?

- Unauthorized JavaScript execution block karne ke liye.
- Inline scripts aur HTML event handlers ko restrict karne ke liye.
- External CSS, images, fonts aur API connections ko control karne ke liye.
- Dusri websites ko apni website iframe mein embed karne se rokne ke liye.
- XSS attack ka impact kam karne ke liye.

CSP ek additional security layer hai. Ye unsafe code ko automatically fix nahi karta. Output encoding aur HTML sanitization bhi zaroori hain.

## 3. CSP internally kaise kaam karta hai?

```text
Browser HTTP request bhejta hai
              |
              v
Server HTML + CSP header return karta hai
              |
              v
Browser CSP policy read karta hai
              |
              v
Resource ya script ko check karta hai
              |
              +-- Allowed --> Load / Execute
              |
              +-- Not allowed --> Block / Report
```

Server policy define karta hai, lekin policy ko enforce browser karta hai.

## 4. CSP XSS attack ko kaise prevent karta hai?

Maan lo ek vulnerable local test application user ka HTML bina sanitize kiye render karti hai:

```html
<img src="invalid" onerror="alert('XSS')" />
```

Agar CSP configured nahi hai, to image load fail hone par `onerror` ke andar ka JavaScript execute ho sakta hai.

Agar server ye CSP header bhejta hai:

```http
Content-Security-Policy: default-src 'self'; script-src 'self';
```

Browser inline event handler ko block kar dega. Injected HTML page mein present reh sakta hai, lekin handler execute nahi hoga.

**Important:** CSP har tarah ke XSS ko prevent nahi karta. Application mein unsafe HTML rendering ko bhi fix karna hoga.

## 5. Important CSP directives

Directive ek rule hai jo decide karta hai ki particular type ka resource kahan se load ho sakta hai.

| Directive | Kaam | Example |
| --- | --- | --- |
| `default-src` | Most resource-loading directives ke liye fallback | `default-src 'self'` |
| `script-src` | JavaScript sources aur execution control karta hai | `script-src 'self'` |
| `style-src` | CSS sources control karta hai | `style-src 'self'` |
| `img-src` | Image sources control karta hai | `img-src 'self' data:` |
| `font-src` | Fonts control karta hai | `font-src 'self'` |
| `connect-src` | Fetch, AJAX, WebSocket aur similar connections control karta hai | `connect-src 'self' https://api.example.com` |
| `frame-src` | Page ke andar kaun se iframe load ho sakte hain | `frame-src 'none'` |
| `frame-ancestors` | Kaun si website tumhare page ko embed kar sakti hai | `frame-ancestors 'none'` |
| `object-src` | Object aur embed resources control karta hai | `object-src 'none'` |
| `base-uri` | HTML base element ko restrict karta hai | `base-uri 'none'` |
| `form-action` | Form kahan submit ho sakta hai | `form-action 'self'` |

`frame-ancestors`, `base-uri` aur `form-action` ka fallback `default-src` nahi hota. Inko explicitly configure karo.

### Common source expressions

| Value | Meaning |
| --- | --- |
| `'self'` | Sirf same origin allowed |
| `'none'` | Koi source allowed nahi |
| `https://cdn.example.com` | Specific trusted origin allowed |
| `https:` | HTTPS sources allowed (broad permission) |
| `*` | Broad wildcard permission; scripts ke liye avoid karo |
| `'unsafe-inline'` | Relevant directive mein inline code allow karta hai; protection weak hoti hai |
| `'unsafe-eval'` | `eval()` jaise string-based JavaScript evaluation allow karta hai |
| `'nonce-<value>'` | Matching nonce wale script/style ko authorize karta hai |
| `'sha256-<hash>'` | Matching cryptographic hash wale content ko authorize karta hai |

CSP keywords jaise `'self'` aur `'none'` mein single quotes required hain.

## 6. Express.js mein CSP kaise implement karein?

### Method 1: Custom middleware

```typescript
import express from "express";
import path from "node:path";

const app = express();

app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join("; "),
  );
  next();
});

app.use(express.static(path.join(process.cwd(), "public")));
app.listen(3000);
```

Middleware ko HTML serve karne wali routes aur static middleware se pehle register karo. Nahi to response CSP header set hone se pehle send ho sakta hai.

### Method 2: Helmet.js use karke

```bash
npm install helmet
```

```typescript
import express from "express";
import helmet from "helmet";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'none'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
      },
    },
  }),
);

app.listen(3000);
```

Helmet CSP ke saath dusre security headers bhi set karta hai. Local HTTP development mein iske additional defaults ka effect test karo. Development exceptions ko production configuration se separate rakho.

## 7. CSP nonce kya hai?

Nonce ek cryptographically random value hai jo har HTML response ke liye generate ki jati hai. Isse selected inline scripts allow kar sakte hain, bina sabhi inline scripts ko permission diye.

```typescript
import express from "express";
import { randomBytes } from "node:crypto";

const app = express();

app.get("/", (req, res) => {
  const nonce = randomBytes(16).toString("base64");

  res.setHeader(
    "Content-Security-Policy",
    `default-src 'self'; script-src 'nonce-${nonce}'; ` +
      "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; " +
      "form-action 'self'",
  );
  res.setHeader("Cache-Control", "no-store");

  res.send(`
    <!doctype html>
    <html>
      <body>
        <h1>CSP nonce example</h1>
        <script nonce="${nonce}">
          console.log("Authorized inline script");
        </script>
        <script>
          console.log("Blocked inline script");
        </script>
      </body>
    </html>
  `);
});

app.listen(3000);
```

Pehla script execute hoga kyunki uska nonce CSP header se match karta hai. Dusra inline script block hoga.

- Har HTML response ke liye fresh, unpredictable nonce generate karo.
- Header aur trusted script tag mein same nonce hona chahiye.
- Untrusted script content ko nonce mat do.
- Nonce inline `onclick` ya `onerror` handlers ko authorize nahi karta.
- Cached HTML ke through nonce reuse mat karo.

Nonce-based ya hash-based strict CSP sirf trusted origins ki list par depend karne wali policy se generally stronger hoti hai. Trusted script-loading architecture ke hisaab se `'strict-dynamic'` bhi consider kar sakte ho.

## 8. CSP vs CORS

| Feature | CSP | CORS |
| --- | --- | --- |
| Full form | Content Security Policy | Cross-Origin Resource Sharing |
| Purpose | Document kya load ya execute kar sakta hai | Cross-origin response ko browser JavaScript read kar sakta hai ya nahi |
| Header | `Content-Security-Policy` | `Access-Control-Allow-Origin` aur related headers |
| Enforced by | Browser | Browser |
| Protection | XSS ka impact, unauthorized resource loading, clickjacking | Unauthorized cross-origin response reading |

### Practical example

Frontend: `http://localhost:3000`

Backend: `http://localhost:4000`

Frontend ki CSP mein API origin allow hona chahiye (agar `connect-src` restricted hai):

```http
Content-Security-Policy: default-src 'self'; connect-src 'self' http://localhost:4000;
```

Backend ki CORS configuration mein frontend origin allow hona chahiye:

```http
Access-Control-Allow-Origin: http://localhost:3000
```

CSP decide karta hai frontend API se connection initiate kar sakta hai ya nahi. CORS decide karta hai browser cross-origin response ko frontend JavaScript ke liye expose karega ya nahi. Dono server-side authentication aur authorization ka replacement nahi hain.

## 9. CSP Report-Only mode

Existing production application par directly strict CSP lagane se legitimate resources bhi block ho sakte hain.

Pehle Report-Only mode mein test kar sakte ho:

```http
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none';
```

Is mode mein browser policy violations report karta hai, lekin is policy ki wajah se resources block nahi karta. Server par reports receive karne ke liye reporting endpoint configure karna hoga aur browser support test karna hoga.

Jab policy verify ho jaye, enforcing `Content-Security-Policy` header use karo.

## 10. Chrome DevTools mein CSP kaise check karein?

1. Website open karo aur `F12` press karo.
2. Network tab mein jao aur page reload karo.
3. Main HTML document request select karo.
4. Response Headers mein `Content-Security-Policy` dekho.
5. Console tab mein CSP violations check karo.
6. Apni local test HTML file mein unauthorized script ya inline script add karke reload karo aur verify karo ki browser use block kar raha hai.

Example violation:

```text
Refused to execute inline script because it violates the
following Content Security Policy directive: "script-src 'self'".
```

DevTools console mein manually JavaScript execute karke CSP test mat karo, kyunki DevTools ka behavior normal page scripts se different ho sakta hai.

## 11. Production best practices

- HTML meta tag ke bajaye HTTP response header prefer karo. `frame-ancestors` jaise kuch directives meta policy mein supported nahi hain.
- `'unsafe-inline'`, `'unsafe-eval'` aur broad script wildcards avoid karo.
- Trusted inline scripts ke liye nonce ya hash use karo.
- Trusted API, CDN aur external resources explicitly allow karo.
- Unused features ke liye `object-src 'none'` aur `base-uri 'none'` use karo.
- Agar application ko iframe mein embed nahi karna hai, to `frame-ancestors 'none'` use karo.
- Output encoding, HTML sanitization, safe DOM APIs aur server-side validation bhi use karo.
- Existing production application mein pehle Report-Only mode mein policy test karo.
- CSP header frontend HTML response par set karo, sirf backend JSON API response par nahi.
- Agar React frontend alag server ya CDN par host hai, to CSP wahan configure karo.
- Sample policy ko apne actual resources ke according customize karo; strict policy third-party services, inline CSS aur development tooling ko block kar sakti hai.

## 12. CSP ki limitations

CSP sabhi XSS attacks, SQL injection, CSRF ya broken authentication ko prevent nahi karta. Postman jaise non-browser HTTP clients par browser wali CSP restrictions apply nahi hoti hain.

## 13. Summary

CSP server ke through browser ko diye gaye security rules hain, jo decide karte hain ki web page kaun se resources load aur execute kar sakta hai. Ye XSS aur unauthorized resource loading ka impact kam karne ke liye important additional security layer hai.

## References

- [MDN: Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [OWASP: CSP Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [Helmet documentation](https://helmetjs.github.io/)
