# Keycloak SSO: Current Architecture

## Overview
Current Node.js + Express backend acts as a confidential OIDC client and browser-facing backend (BFF). Keycloak is the identity provider; React uses an opaque application session cookie.

```mermaid
flowchart LR
    U[Browser / React :5500] -->|Session cookie| B[Express BFF :4000]
    U <-->|Browser redirects| K[Keycloak]
    B <-->|OIDC discovery and code exchange| K
    B --> M[Map: login transactions]
    B --> F[JSON: application sessions]
    K -->|Signed back-channel logout token| B
```

## Login sequence
```mermaid
sequenceDiagram
    participant U as Browser
    participant B as Express
    participant K as Keycloak
    U->>B: GET /keycloak
    B->>B: Generate state, nonce, PKCE verifier and challenge
    B->>B: Store transaction with 10-minute expiry
    B-->>U: Transaction cookie + 302 redirect
    U->>K: Authorization request with S256 challenge
    K->>K: Authenticate or reuse SSO session
    K-->>U: Redirect with code and state
    U->>B: GET /auth/callback
    B->>B: Consume transaction and validate expiry
    B->>K: Exchange code with verifier and client authentication
    K-->>B: Tokens
    B->>B: Validate OIDC response and create local session
    B-->>U: sid cookie + redirect to React
    U->>B: GET /home with sid cookie
    B-->>U: User data after session validation
```

## Logout sequence
```mermaid
sequenceDiagram
    participant U as Browser
    participant B as Express
    participant K as Keycloak
    U->>B: POST /logout
    B->>B: Find session, build end-session URL, delete session
    B-->>U: Clear cookie and return logout URL
    U->>K: Navigate to end-session URL
    K->>K: End SSO session
    K->>B: POST /auth/backchannel-logout
    B->>B: Verify JWT and remove sessions matching Keycloak sid
    B-->>K: HTTP 200
    K-->>U: Redirect to registered frontend URL
```

## Implementation checklist
- [x] OIDC discovery and confidential client authentication
- [x] Authorization Code Flow with PKCE S256
- [x] State and nonce verification
- [x] One-time login transaction consumption and expiry check
- [x] Opaque local session cookie and authentication middleware
- [x] RP-initiated logout handler and missing-session handling
- [x] Back-channel logout signature verification using remote JWKS
- [x] Logout-specific claims validation and SID-based deletion
- [ ] Confirm logout route precedes mandatory authentication middleware
- [ ] Confirm CSRF Origin validation is applied to browser mutations
- [ ] Automatic cleanup of abandoned login transactions
- [ ] Logout JTI replay tracking
- [ ] Redis shared storage and atomic session operations
- [ ] Access token forwarding and refresh strategy (if APIs require tokens)
- [ ] Multi-client SSO and single logout integration tests
- [ ] HTTPS, secure cookies and production configuration

## Current limitations
Map is process-local; JSON storage is not suitable for concurrent multi-instance deployment. The six-hour application session is independent of Keycloak session expiry. The logout handler returns a URL; browser navigation is required to terminate the central SSO session. Back-channel logout depends on reachable endpoints and compatible SID/expiry claims. Remove unused static public key and jsonwebtoken import. Never log tokens or logout URLs containing ID tokens.

Status is based on the supplied code, not runtime testing. Discussed features not shown in the latest code are left unchecked.
