# Cross-Site Scripting (XSS) Attack — Hinglish Guide

## 1. XSS kya hai?

Cross-Site Scripting (XSS) ek web security vulnerability hai jisme untrusted input ko website galti se executable HTML ya JavaScript ki tarah interpret kar leti hai. Attacker ka code victim ke browser mein website ke origin ke context mein execute ho sakta hai.

SQL Injection database ko target karta hai, jabki XSS browser ko target karta hai.

## 2. XSS kaise kaam karta hai?

```text
Attacker input -> Vulnerable website -> Unsafe rendering -> Victim browser
```

Maan lo website user ka naam input se leti hai aur page par display karti hai.

### Vulnerable code

```html
<input id="username">
<button onclick="showName()">Submit</button>
<div id="result"></div>
<script>
  function showName() {
    const name = document.querySelector('#username').value;
    document.querySelector('#result').innerHTML = name;
  }
</script>
```

Normal input `Yogesh` display ho jayega. Apne local demo mein harmless test input try karo:

```html
<img src="invalid" onerror="alert('XSS')">
```

`innerHTML` input ko HTML parse karta hai. Image load fail hone par event handler execute ho sakta hai, agar CSP ise block nahi karti. Ye local example unsafe rendering dikhata hai; real XSS mein attacker ko victim tak input pahunchana hota hai.

### Secure code

```javascript
document.querySelector('#result').textContent = name;
```

`textContent` input ko plain text ki tarah treat karta hai. HTML execute nahi hota.

## 3. XSS ke types

### Stored XSS (Persistent)

Attacker ka input database mein save ho jata hai aur baad mein kisi user ke browser mein unsafe rendering ke through execute hota hai.

Example: ERP mein customer name, invoice remarks ya product description save karna aur baad mein `innerHTML` se display karna.

```text
Attacker -> Database -> Website -> Victim browser
```

### Reflected XSS (Non-persistent)

Request ka untrusted input server response mein bina proper encoding ke reflect hota hai. Victim jab crafted request open karta hai tab code execute ho sakta hai.

```typescript
// Vulnerable Express route
app.get('/search', (req, res) => {
  res.send(`<h1>Search: ${req.query.q}</h1>`);
});
```

Safer option agar HTML required nahi hai:

```typescript
app.get('/search', (req, res) => {
  res.type('text/plain').send(`Search: ${String(req.query.q ?? '')}`);
});
```

### DOM-based XSS

Client-side JavaScript untrusted source se data lekar unsafe DOM sink mein pass karta hai. Server ko malicious data receive karna zaroori nahi hai.

```javascript
// Vulnerable
element.innerHTML = location.hash.slice(1);

// Safe for plain text
element.textContent = location.hash.slice(1);
```

Stored/reflected data delivery ko describe karte hain; DOM-based client-side execution mechanism ko. Ye categories overlap bhi kar sakti hain.

## 4. XSS ka impact

- JavaScript-accessible sensitive data aur localStorage tokens expose ho sakte hain.
- Victim ke authenticated session se unauthorized API requests ho sakti hain.
- Page content modify ho sakta hai ya fake login form display ho sakta hai.
- ERP mein user ke permissions ke andar unauthorized actions ho sakte hain.

## 5. XSS prevent kaise karein?

### A. Safe DOM methods use karo

Untrusted data ko `innerHTML`, `outerHTML`, `document.write()` ya `eval()` mein directly pass mat karo.

```javascript
const p = document.createElement('p');
p.textContent = userInput;
document.body.appendChild(p);
```

### B. Context-aware output encoding

HTML text, HTML attributes, URLs, CSS aur JavaScript alag contexts hain. Har context ke liye appropriate encoding aur validation chahiye. Untrusted input ko inline JavaScript, event handlers ya CSS mein insert karne se bacho. URLs ke liye allowed protocols (jaise https) validate karo. Sirf `<script>` remove karna sufficient nahi hai.

### C. DOMPurify se HTML sanitize karo

Agar rich text formatting allow karni hai, maintained HTML sanitizer use karo.

```bash
npm install dompurify
```

```javascript
import DOMPurify from 'dompurify';
const cleanHTML = DOMPurify.sanitize(userInput);
element.innerHTML = cleanHTML;
```

Sanitized HTML ko baad mein unsafe tarike se modify mat karo aur dependency updated rakho.

### D. React mein default escaping

```jsx
// Safe for plain text
<div>{userInput}</div>

// Unsafe for untrusted HTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// If rich HTML is required
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userInput) }} />
```

React JSX text escape karta hai, lekin unsafe DOM operations aur untrusted URLs ke liye developer ko precautions lene padte hain.

### E. Express Helmet aur Content Security Policy (CSP)

```bash
npm install helmet
```

```typescript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"]
    }
  }
}));
```

CSP browser ko restrict karti hai ki kaun se scripts aur resources execute/load ho sakte hain. Inline scripts ke liye zaroorat padne par secure nonce ya hash use karo. Policy ko application ke legitimate resources ke hisaab se configure aur test karo.

Agar React frontend aur Express API alag servers par hosted hain, CSP header frontend HTML response par configure karo. Sirf JSON API par Helmet lagane se frontend document protect nahi hota.

CSP defense-in-depth hai, safe rendering ka replacement nahi.

### F. HttpOnly cookies

```typescript
res.cookie('accessToken', token, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: 60 * 60 * 1000
});
```

- `httpOnly`: JavaScript cookie read nahi kar sakti.
- `secure`: Cookie HTTPS par transmit hoti hai (localhost exceptions ho sakte hain).
- `sameSite`: Cross-site requests mein cookie sending restrict karke CSRF protection mein help karta hai. Application ke login flow ke hisaab se configure karo.
- `maxAge`: Cookie expiry set karta hai.

HttpOnly XSS prevent nahi karta. Injected JavaScript victim ke session se requests kar sakti hai, chahe token read na kar sake.

### G. Zod input validation

```typescript
import { z } from 'zod';

const customerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().email()
});
```

Validation business rules enforce karta hai. Ye output encoding ya sanitization ka replacement nahi hai.

## 6. SQL Injection vs XSS

| Feature | SQL Injection | XSS |
|---|---|---|
| Target | Database | Browser |
| Unsafe operation | Dynamic SQL construction | Unsafe HTML/DOM rendering |
| Injected content | SQL | HTML/JavaScript |
| Primary prevention | Parameterized queries | Context-aware encoding and safe sinks |
| Additional protection | Least privilege | CSP and HTML sanitization |

## 7. ERP production checklist

- [ ] Customer names, invoice remarks aur item descriptions safely render ho rahe hain.
- [ ] Invoice print templates aur HTML previews mein untrusted content properly escaped hai.
- [ ] Rich HTML maintained sanitizer se sanitize hota hai.
- [ ] Frontend document par CSP configured hai.
- [ ] Authentication cookies HttpOnly aur Secure hain, appropriate SameSite ke saath.
- [ ] Backend har API request par authorization aur tenant isolation verify karta hai.
- [ ] Dependencies updated hain.
- [ ] Harmless XSS test cases authorized local/test environment mein verify kiye gaye hain.

## 8. Interview answer

XSS ek client-side security vulnerability hai jisme untrusted input executable code ban kar victim ke browser mein website ke origin ke context mein run ho sakta hai. Isko prevent karne ke liye context-aware output encoding, safe DOM methods, HTML sanitization aur defense-in-depth ke liye CSP use karte hain.

## References

- [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP DOM-based XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html)
- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [DOMPurify](https://github.com/cure53/DOMPurify)
- [Helmet](https://helmetjs.github.io/)
