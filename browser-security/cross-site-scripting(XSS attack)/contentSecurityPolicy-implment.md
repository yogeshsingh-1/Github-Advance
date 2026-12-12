# What is CSP (Header)?

A Content Security Policy (CSP) is a browser security standard that tells a web browser which sources of content (like scripts, styles, images, and frames) are allowed to load and run on a page.

It works mainly as a defense against cross-site scripting (XSS) and clickjacking by blocking unauthorized or injected code before it executes.

Website ko secure karne ke liye browser ko kuch security instructions deni padti hain. Ye instructions server HTTP Security Response Headers ke through browser ko deta hai.

Content-Security-Policy (CSP) ek security header hai, aur iske andar multiple directives hoti hain. Iske alawa bhi kaafi important security headers hote hain.

# Content Security Policy (CSP) directives

Ye control karti hain ki browser website par kya load aur execute kar sakta hai.
Directive -> Kyu use karte hain?

- default-src
  Resources ke liye default fallback policy define karne ke liye.
- script-src
  JavaScript loading aur execution control karne ke liye.

- style-src
  CSS sources restrict karne ke liye.

- img-src
  Images ke sources control karne ke liye.

- connect-src
  Fetch, AJAX, WebSocket aur API connections restrict karne ke liye.

- font-src
  Fonts ke sources control karne ke liye.

- frame-src
  Website ke andar doosri websites ko iframe mein load karne ke liye.

- frame-ancestors
  Doosri websites ko apni website iframe mein load karne se restrict karne ke liye.

- object-src
  Object aur embed resources restrict karne ke liye.

- media-src
  Audio aur video sources control karne ke liye.
- worker-src
  Web Workers aur Service Workers ke script sources control karne ke liye.
- form-action
  Form data kahan submit ho sakta hai, control karne ke liye.
- base-uri
  HTML base URL ko restrict karne ke liye.
- manifest-src
  Web application manifest ke sources control karne ke liye.
- upgrade-insecure-requests
  HTTP resource requests ko HTTPS mein upgrade karne ke liye.
- sandbox
  Document ki browser capabilities restrict karne ke liye.

- report-uri (deprecated)
  CSP violations ki reporting ke liye.
- report-to
  CSP violations ki reporting ke liye.

y: default-src 'self';

# default-src kya hai?

Ye ek fallback directive hai. Agar kisi resource ke liye specific directive define nahi ki gayi hai, toh browser default-src ki policy follow karega.

Jaise:

- script-src → JavaScript
- style-src → CSS
- img-src → Images
- font-src → Fonts
- connect-src → Fetch, AJAX, WebSocket
- frame-src → Iframes

# CSP ke special keywords ke liye single quotes use hote hain:

'self'  -> Same-origin resources allow karna
'none'  -> 	Sabhi sources block karna
'unsafe-inline'  -> Inline code allow karna
'unsafe-eval'   -> String-based code execution allow karna
'strict-dynamic'  -> Trusted scripts ka trust propagate karna

and Domains aur URLs ke liye single quotes nahi lagte:

https://www.youtube-nocookie.com
https://www.youtube.com
https://cdn.example.com

res.set({
"Content-Security-Policy":
"default-src 'self'; script-src 'self'; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com;",
});

2. 'self' kya hai?
   'self' ka meaning hai Same Origin, jisme teen cheezein match honi chahiye:

- Protocol
- Domain
- Port
  Suppose tumhari website https://erp365.in hai.
