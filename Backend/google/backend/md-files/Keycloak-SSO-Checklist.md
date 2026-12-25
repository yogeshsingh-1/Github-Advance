# Keycloak SSO & Microservices Implementation Checklist

> Status shared Node.js / Express code ke static review par based hai. Checked ka matlab code mein implementation visible hai, runtime test pass hona nahi. Unchecked items pending, partial ya unverified hain.

## 1. Authentication / OIDC

- [x] OpenID Connect Discovery
- [x] Authorization Code Flow
- [x] PKCE (S256)
- [x] State generation and verification
- [x] Nonce generation and verification
- [x] Authorization code exchange and ID token validation
- [x] Login transaction expiry (10 minutes)
- [x] One-time transaction consumption (single process)
- [x] Browser redirect to Keycloak and frontend
- [x] SSO-friendly login (forced prompt=login disabled)
- [ ] Validate sub and sid before creating application session
- [ ] Automatic cleanup of expired login transactions
- [ ] Rate limit login initiation

## 2. Application Session Management

- [x] Random application session ID
- [x] Server-side session storage (JSON file)
- [x] HttpOnly session cookie
- [x] SameSite=Lax cookie
- [x] Session expiry (6 hours)
- [x] Authentication middleware and expiry validation
- [x] Replace previous browser session after login
- [ ] Redis-based distributed session storage
- [ ] Atomic session and transaction operations
- [ ] Automatic session expiry using Redis TTL
- [ ] Keycloak SID to application session mapping in Redis
- [ ] Coordinate application session lifetime with Keycloak session lifetime
- [ ] Handle storage failures and concurrent updates

## 3. Logout / Single Logout

- [x] RP-Initiated Logout URL generation
- [x] ID token hint and post-logout redirect URI
- [x] Local session deletion and cookie removal
- [x] Missing-session handling in logout handler
- [x] Back-channel logout handler
- [x] Dynamic JWKS signature verification for logout tokens
- [x] Issuer, audience, algorithm, expiry and token-age validation
- [x] Logout event, SID, JTI and nonce-absence validation
- [x] Delete application sessions matching Keycloak SID
- [ ] Confirm logout route is before mandatory authentication middleware
- [ ] Verify frontend navigates to Keycloak logout URL
- [ ] Verify back-channel URL and session-required setting in Keycloak
- [ ] Logout token replay protection using JTI (atomic processing)
- [ ] Distinguish invalid tokens from JWKS/network failures
- [ ] Verify logout token exp claim compatibility with Keycloak version
- [ ] Test administrator-triggered logout and cross-application logout
- [ ] Handle failed browser navigation / central logout retry if required

Optional: logout state and backend logout callback only if callback correlation or additional processing is needed. Direct frontend redirect is valid.

## 4. Multiple Application SSO

- [ ] Register second application as a separate OIDC client in same realm
- [ ] Configure separate redirect and back-channel logout URLs
- [ ] Maintain independent application sessions
- [ ] Test App A login followed by App B login without entering credentials again
- [ ] Test Single Logout across both applications

## 5. Microservice Authentication and Authorization

- [ ] Define API Gateway / BFF architecture (if needed)
- [ ] Manage access tokens server-side
- [ ] Configure API-specific token audiences in Keycloak
- [ ] Implement access token verification middleware using JWKS
- [ ] Validate issuer, audience, signature, expiry and token purpose
- [ ] Configure realm roles, client roles, groups and client scopes
- [ ] Implement role/permission checks in each protected API
- [ ] Map users by issuer + sub to ERP users
- [ ] Enforce tenant and company-level permissions in application database
- [ ] Test unauthorized access (401) and insufficient permissions (403)
- [ ] Implement Client Credentials Grant for service-to-service calls
- [ ] Configure service accounts and least-privilege roles
- [ ] Implement user-token forwarding or token exchange when user delegation is required
- [ ] Implement refresh token handling if APIs need continued access
- [ ] Handle refresh failure, rotation and concurrent refresh safely

## 6. Production Security and Deployment

- [x] Keycloak issuer, client ID and secret from environment variables
- [ ] Confirm CSRF protection on logout and other cookie-authenticated write endpoints
- [ ] Confirm strict CORS allowlist and credential configuration
- [ ] Enable HTTPS and Secure cookies in production
- [ ] Disable allowInsecureRequests in production
- [ ] Configure cookie SameSite according to deployment domains
- [ ] Move redirect URLs to environment configuration
- [ ] Remove unused hardcoded public key, jsonwebtoken import and duplicate event constant
- [ ] Move sessionPath out of app.js to avoid circular imports
- [ ] Rotate any previously exposed client secrets
- [ ] Configure Keycloak brute-force protection, MFA and account policies as required
- [ ] Add audit logging without logging tokens or secrets
- [ ] Configure Keycloak production database, backups and recovery
- [ ] Configure health checks, monitoring and high availability as required

## 7. Recommended Next Steps (Priority Order)

1. Multiple Application SSO and Single Logout testing.
2. Access token verification and audience configuration.
3. RBAC and tenant/company authorization.
4. Service-to-service authentication.
5. Redis sessions, atomic transactions and replay protection.
6. Production security, session lifetime coordination and integration testing.

Security fixes (CSRF, HTTPS, secrets, token validation) must be completed before production exposure, regardless of learning order.

## References

- https://www.keycloak.org/documentation
- https://openid.net/specs/openid-connect-core-1_0.html
- https://openid.net/specs/openid-connect-rpinitiated-1_0.html
- https://openid.net/specs/openid-connect-backchannel-1_0.html
