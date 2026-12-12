# Clickjacking Attack – Hinglish Guide

## 1. Clickjacking kya hota hai?

Clickjacking ek web security attack hai jisme user ko misleading interface dikhakar usse aisa action karwa diya jata hai jo wo actually perform nahi karna chahta tha.

Ise **UI Redressing Attack** bhi kaha jata hai.

For example, user ko lagta hai ki wo ek normal button click kar raha hai, lekin uska click kisi doosre web page ke sensitive control par register ho sakta hai. Agar user pehle se us application mein logged in hai aur browser session available hai, toh unintended action perform ho sakta hai.

## 2. iframe ka kya role hai?

HTML ka `<iframe>` element ek web page ke andar doosra web page embed karne ke liye use hota hai. Ye legitimate feature hai, jaise video, map aur document preview ke liye.

Clickjacking mein web page ki visual presentation aur user ke actual interaction ke beech mismatch ka misuse kiya jata hai. Cross-origin iframe ka DOM access blocked hona apne aap mein clickjacking protection nahi hai.

## 3. Clickjacking ke possible effects

- User ki account settings unintentionally change ho sakti hain.
- User unwanted permission ya approval de sakta hai.
- Records delete ya modify ho sakte hain.
- Sensitive business transactions unintentionally initiate ho sakte hain.

Har case mein impact application ke available actions, browser policies, authentication aur additional confirmation requirements par depend karta hai.

ERP example: ek logged-in user se anjaane mein invoice approval ya document deletion karwana business data ko affect kar sakta hai.

## 4. Clickjacking ko kaise prevent karein?

### Method 1: X-Frame-Options

Ye HTTP response header browser ko batata hai ki page ko frame ke andar render karne ki permission hai ya nahi.

```http
X-Frame-Options: DENY
```

`DENY` kisi bhi origin ko page embed karne se rokta hai, including same origin.

```http
X-Frame-Options: SAMEORIGIN
```

`SAMEORIGIN` sirf same-origin framing allow karta hai. Same origin ka matlab same scheme, host aur port hai.

> `ALLOW-FROM` obsolete hai. Iska use mat karo.

### Method 2: Content Security Policy (CSP)

CSP ka `frame-ancestors` directive control karta hai ki kaun se parent pages current page ko embed kar sakte hain.

**Completely block embedding:**

```http
Content-Security-Policy: frame-ancestors 'none';
```

**Sirf same origin ko allow karo:**

```http
Content-Security-Policy: frame-ancestors 'self';
```

**Specific trusted origin ko allow karo:**

```http
Content-Security-Policy: frame-ancestors 'self' https://portal.example.com;
```

Modern browsers mein `frame-ancestors` preferred hai, kyunki isme trusted origins ko explicitly specify kar sakte hain.

Important:

- `frame-ancestors` ko HTTP response header mein configure karo, HTML meta tag mein nahi.
- `default-src 'none'` automatically `frame-ancestors` set nahi karta.
- Modern browsers valid enforced `frame-ancestors` ko X-Frame-Options par precedence dete hain. Dono headers use karte samay compatible policies rakho.
- Report-Only CSP policy framing ko block nahi karti.

### frame-src vs frame-ancestors

| Directive         | Purpose                                                         |
| ----------------- | --------------------------------------------------------------- |
| `frame-src`       | Meri website kis doosre page ko iframe mein load kar sakti hai? |
| `frame-ancestors` | Kaun meri website ko iframe mein embed kar sakta hai?           |

Clickjacking prevention ke liye `frame-ancestors` use hota hai.

## 5. Node.js + Express.js mein implementation

### Without external package

```typescript
import express from "express";

const app = express();

app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  next();
});

app.get("/", (req, res) => {
  res.send("Clickjacking protection enabled");
});

app.listen(3000);
```

Middleware routes se pehle register karo. Agar existing CSP policy hai, toh usme `frame-ancestors` add karo; existing security directives replace mat karo.

### Using Helmet

Install package:

```bash
npm install helmet
```

```typescript
import express from "express";
import helmet from "helmet";

const app = express();

app.use(
  helmet({
    xFrameOptions: { action: "deny" },
    contentSecurityPolicy: {
      directives: {
        frameAncestors: ["'none'"],
      },
    },
  }),
);
```

Helmet ki doosri default security policies ko application ke frontend requirements ke according review karo.

**Important for separate React frontend:** Agar Express sirf JSON API serve karta hai aur React application Nginx, CDN ya kisi aur server se serve hoti hai, toh clickjacking protection React ke HTML document ke response par configure karo. Sirf API responses mein headers lagana sufficient nahi hai.

## 6. Additional security measures

- Session cookies mein appropriate `SameSite=Lax` ya `SameSite=Strict`, `HttpOnly` aur HTTPS par `Secure` use karo.
- Sensitive operations ke liye re-authentication ya transaction-specific confirmation consider karo.
- Har sensitive API par server-side authorization enforce karo.
- CSRF protection bhi implement karo. Lekin CSRF token aur SameSite cookies framing restrictions ka replacement nahi hain.
- JavaScript frame-busting par primary defense ke roop mein depend mat karo.

## 7. Apni application ki protection kaise verify karein?

Browser mein apni authorized application open karo aur DevTools > Network > main HTML document > Response Headers check karo.

Expected headers (jab framing completely block karni ho):

```http
X-Frame-Options: DENY
Content-Security-Policy: frame-ancestors 'none'
```

Windows terminal se apne local server ke headers inspect kar sakte ho:

```bash
curl.exe -s -D - -o NUL http://localhost:3000/
```

Production mein bhi final HTML response check karo, kyunki reverse proxy ya CDN headers modify kar sakta hai. Legitimate iframe integrations hain toh unki compatibility bhi verify karo.

## 8. Clickjacking vs XSS vs CSRF

| Attack       | Main concept                                                     | Primary prevention                                     |
| ------------ | ---------------------------------------------------------------- | ------------------------------------------------------ |
| Clickjacking | User ke UI interaction ko misleading banana                      | CSP `frame-ancestors`, X-Frame-Options                 |
| XSS          | Untrusted script ko trusted page ke context mein execute karwana | Output encoding, sanitization, CSP as defense in depth |
| CSRF         | Authenticated browser se unwanted request karwana                | CSRF tokens, SameSite cookies, origin validation       |

## 9. Interview answer

Clickjacking ek UI redressing attack hai jisme user ko mislead karke unintended action perform karwaya jata hai. Ise prevent karne ke liye CSP ka `frame-ancestors` directive aur `X-Frame-Options` HTTP response header use karte hain.

## 10. References

- [MDN – Clickjacking](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Clickjacking)
- [MDN – X-Frame-Options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options)
- [OWASP – Clickjacking Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html)
- [MDN – Content Security Policy guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
