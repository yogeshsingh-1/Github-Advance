# Understaning the domain attribute in cookies

# What is the domain attribute ?

The domain attribute in cookies control which hosts (domains or subdomains) browser should send the cookie to.
It helps define the scope of visibility for that cookie.

# How it works

When a cookie is set without a domain attribute, it is only sent to the origin(host) that set it.

But when a domain is specified.

- The cookie becomes available to that domain and all it subdomains.

# Cookies port-specific nahi hoti hain.

Agar tum localhost:3000 par cookie set karte ho, toh woh localhost:4000 ya kisi bhi doosre localhost port par accessible ho sakti hai, provided cookie ki baaki conditions match karti hon.

# Cookie kis par depend karti hai?

Attribute Cookie par effect
Domain ✅ Host/domain access
Path ✅ URL path access
Secure ✅ Secure connection
HttpOnly ✅ JavaScript access
SameSite ✅ Cross-site requests
Expires ✅ Expiration time
Max-Age ✅ Cookie lifetime
Port ❌ Port-based restriction nahi hoti
