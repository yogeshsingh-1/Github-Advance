# NPM Package Purpose Recommendation

# openid-client (npm install openid-client) - Authentication

SSO, OAuth 2.0, OIDC
Best choice

Is package se tum implement kar sakte ho:

- Authorization Code Flow
- PKCE (S256)
- OpenID Connect Discovery
- State and Nonce validation
- Token exchange
- Refresh token
- Token introspection
- Token revocation
- UserInfo endpoint
- RP-Initiated Logout
- Client Credentials Flow

# jose (npm install jose) - Token Verification

JWT verification
JWKS Highly recommended

Tum abhi jsonwebtoken aur manually configured RSA public key use kar rahe ho. Uski jagah jose use kar sakte ho.

- JWT signature verification
- Access token validation
- Backchannel logout token verification
- Remote JWKS fetching
- Public key rotation support
- Issuer and audience validation
- Zero dependencies

# redis - (Session management)

# cookie-parser (cookie-handling)

# @keycloak/keycloak-admin-client

Users, roles and realm management Optional

Agar tum apne ERP backend se Keycloak ko manage karna chahte ho, tab iska use karo.

- Create, update and delete users
- Assign roles
- Manage groups
- Reset passwords
- Manage user sessions
- Manage clients and realms
  Ye Keycloak Admin REST API ke liye official client hai.

# passport

Authentication middleware Optional

# keycloak-connect

Official legacy Keycloak adapter Avoid
Keycloak ne 8 December 2026 ko apne Node.js adapter ka End-of-Life announce kar diya hai. Ab iske further releases nahi aayenge.
Keycloak

# Production ke liye final package list

npm install openid-client jose redis cookie-parser

- User management ki requirement ho toh:
  npm install @keycloak/keycloak-admin-client
