# Keycloak SSO: Recommended Production Microservices Architecture

## 1. Design decision
Use Keycloak as the central identity provider, separate confidential OIDC clients per browser application, and a BFF/API gateway per application or trust boundary. Microservices act as OAuth resource servers. Redis stores application sessions and temporary authentication transactions; PostgreSQL stores Keycloak's persistent data. ERP tenant and company authorization remains in the application database.

```mermaid
flowchart TB
    U[User browser] --> A[ERP365 frontend]
    U --> C[Accounting frontend]
    A -->|Opaque cookie| B[ERP BFF / gateway]
    C -->|Opaque cookie| D[Accounting BFF]
    U <-->|Top-level OIDC redirects| K[Keycloak identity provider]
    B <-->|Code exchange / refresh| K
    D <-->|Code exchange / refresh| K
    K -->|Back-channel logout| B
    K -->|Back-channel logout| D
    K --> P[(Keycloak PostgreSQL)]
    B --> R[(Redis: namespaced sessions)]
    D --> R
    B -->|Audience-scoped access token| S[Sales API]
    B -->|Audience-scoped access token| I[Inventory API]
    D -->|Audience-scoped access token| F[Accounting API]
    S -.->|Cached JWKS| K
    I -.->|Cached JWKS| K
    F -.->|Cached JWKS| K
    S --> T[(ERP tenant / company data)]
    I --> T
    F --> T
```

## 2. Responsibilities
| Component | Responsibility |
|---|---|
| Keycloak | Identity, MFA, SSO, token issuance, central logout |
| React | UI, browser navigation, cookie-authenticated BFF requests |
| BFF | OIDC login, local sessions, CSRF, server-side token storage and refresh |
| Resource server | Verify access token signature, issuer, audience, expiry, token purpose and permissions |
| Redis | Shared sessions, transactions, logout replay tracking and SID index |
| ERP database | Tenant membership, company access and document-level authorization |
| Keycloak PostgreSQL | Persistent Keycloak configuration and identity data |

## 3. Keycloak configuration
Use a shared realm for applications that should share SSO. Create separate clients for ERP and accounting, with exact redirect and post-logout URLs. Enable Standard Flow and client authentication for BFF clients; enforce PKCE S256. Disable unused grants. Register reachable back-channel logout URLs and require session SID if using SID-only deletion. Configure resource-specific audiences, client roles and least-privilege service accounts. Use HTTPS and keep admin access restricted.

Example production names (illustrative, not provisioned): `auth.erp365.in`, `erp365.in`, `api.erp365.in`. Prefer same-site frontend/BFF deployment or same-origin reverse proxy; different-site cookies have browser restrictions. Use Secure, HttpOnly, host-only cookies and appropriate SameSite settings. Validate Origin for browser mutations.

## 4. API authentication flow
```mermaid
sequenceDiagram
    participant U as Browser
    participant B as BFF
    participant K as Keycloak
    participant S as Sales API
    U->>B: Request with opaque session cookie
    B->>B: Validate session and CSRF when applicable
    opt Access token expired or near expiry
        B->>K: Refresh token grant
        K-->>B: New tokens or failure
    end
    B->>S: Bearer access token for Sales API
    S->>S: Validate JWT, audience, purpose and permissions
    S->>S: Check tenant and company authorization
    S-->>B: API response
    B-->>U: Response
```

Never use ID tokens as API bearer tokens. Store refresh tokens only when needed, server-side, with restricted access. Serialize concurrent refresh operations and handle rotation/failure. On invalid refresh grant, invalidate local session and require login. JWT verification alone does not guarantee immediate revocation; use short access token lifetimes and additional revocation checks where required.

## 5. Service-to-service authentication
```mermaid
sequenceDiagram
    participant S as Sales Service
    participant K as Keycloak
    participant I as Inventory Service
    S->>K: Client credentials grant
    K-->>S: Service access token
    S->>I: Bearer token with Inventory audience
    I->>I: Validate token and service permissions
    I-->>S: Response
```

Client credentials represent the service, not the user. For delegated user actions, use an appropriately scoped user token or supported token exchange. Do not trust arbitrary user or tenant headers from callers.

## 6. Redis key design
| Key pattern | Lifetime / behaviour |
|---|---|
| `auth:{client}:tx:{id}` | 600 seconds; atomic one-time consumption (GETDEL or equivalent) |
| `auth:{client}:session:{id}` | Bounded by application and Keycloak session policy |
| `auth:{client}:kc-sid:{sid}` | Index of application sessions; remove stale members and coordinate expiry |
| `auth:{client}:logout:jti:{id}` | At least remaining accepted token validity including clock tolerance |

Use atomic operations for logout deletion and replay recording; do not mark successful processing before session deletion succeeds. Protect Redis with network isolation, authentication, TLS where appropriate, and restricted access. Avoid storing tokens in logs. Handle outages explicitly.

## 7. Implementation roadmap
- [ ] Test two OIDC clients in one realm: login A, then login B without re-entering credentials.
- [ ] Test single logout across both applications and administrator-triggered logout.
- [ ] Confirm PKCE enforcement and exact redirect URI configuration.
- [ ] Implement Redis sessions, transactions and SID index.
- [ ] Implement CSRF protection, replay tracking and atomic logout.
- [ ] Implement one resource server (Sales API) with audience and token-purpose checks.
- [ ] Configure client roles and enforce tenant/company permissions.
- [ ] Implement client credentials for service-owned operations.
- [ ] Implement refresh strategy and coordinate session lifetimes where needed.
- [ ] Deploy HTTPS, secrets management, rate limits, audit logs, monitoring and backups.
- [ ] Test invalid tokens, wrong audience, expired sessions, duplicate logout, key rotation and infrastructure outages.

## 8. Deployment considerations
Use supported Keycloak production deployment with a persistent PostgreSQL database, health checks, backups and appropriate reverse proxy/hostname configuration. Add high availability according to load and recovery requirements. Keep Keycloak administration separate from public application access. Disable development-only insecure discovery in production.

## References
- Keycloak documentation: https://www.keycloak.org/documentation
- OIDC RP-Initiated Logout: https://openid.net/specs/openid-connect-rpinitiated-1_0.html
- OIDC Back-Channel Logout: https://openid.net/specs/openid-connect-backchannel-1_0.html
- OAuth Security BCP: https://www.rfc-editor.org/rfc/rfc9700.html

This is a proposed architecture, not an implemented deployment. Service boundaries, hostnames, Redis TTLs and BFF topology are design assumptions; validate them against actual requirements and Keycloak configuration.
