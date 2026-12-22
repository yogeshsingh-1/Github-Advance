# Keycloak Session Management (Hinglish)

Keycloak version: 26.x (including the 26.8 series)

Realms are isolated from one another and can only manage and authenticate the users that they control. Following this security model helps prevent accidental changes and follows the tradition of permitting user accounts access to only those privileges and powers necessary for the successful completion of their current task.

## 1. Session kya hota hai?

Session ek server-side record hota hai jo track karta hai ki user authenticated hai, kab login hua tha aur kis application mein login hua hai.

Keycloak SSO (Single Sign-On) ke through ek identity provider se multiple applications ka authentication manage kar sakte hain.

Example:

- User ERP365 mein login karta hai.
- Keycloak ek SSO User Session maintain karta hai.
- User same realm mein configured doosri application open karta hai.
- Agar existing SSO session valid hai aur application ki authentication requirements satisfy hoti hain, toh Keycloak user ko dobara credentials enter karaye bina authenticate kar sakta hai.

---

## 2. Keycloak mein sessions ke types

| Session | Purpose |
|---|---|
| Authentication Session | Login process ke dauran temporary state maintain karta hai. |
| SSO User Session | Realm level par authenticated user ki session state manage karta hai. |
| Client Session | Kisi particular client/application ke liye session state manage karta hai. |
| Offline Session | Offline token ke through background access support karta hai. |
| Persistent User Session | User/client session data database mein persist karta hai. |
| Transient Session | Kuch use cases mein long-lived server-side user session establish kiye bina token issue karne ki facility. |

### Authentication Session

Jab user login initiate karta hai tab temporary authentication session create hota hai.

Isme authentication process se related information maintain ki jaati hai, jaise login flow ki current state, client aur redirect details.

Login complete hone ya authentication session expire hone par ye temporary session remove ho sakta hai.

### SSO User Session

Successful authentication ke baad Keycloak user ki SSO session maintain karta hai.

Ye SSO session kisi particular application tak limited nahi hoti.

### Client Session

Har client jisme user SSO session ke through login karta hai uske liye associated client session maintain ki jaati hai.

Ek SSO user session ke saath multiple client sessions associate ho sakti hain.

```mermaid
flowchart TD
    A[User login] --> B[Temporary Authentication Session]
    B -->|Successful authentication| C[SSO User Session]
    C --> D[ERP365 Client Session]
    C --> E[Billing App Client Session]
    C --> F[Reporting App Client Session]
```

Client ke session timeout ka expire hona zaroori nahi ki poori SSO User Session ko khatam kar de. Jab SSO session khatam hoti hai, associated online client sessions bhi terminate hoti hain.

---

## 3. Session timeout settings

Admin Console mein:

```text
Realm settings > Sessions
```

| Setting | Meaning |
|---|---|
| SSO Session Idle | Keycloak ke hisaab se inactivity ki maximum permitted duration. |
| SSO Session Max | SSO User Session ki absolute maximum lifetime. |
| Client Session Idle | Individual application ki session inactivity limit. |
| Client Session Max | Individual application ki absolute session lifetime. |
| SSO Session Idle Remember Me | Remember Me enabled hone par applicable SSO idle timeout. |
| SSO Session Max Remember Me | Remember Me enabled hone par applicable maximum SSO lifetime. |
| Offline Session Idle | Offline session inactivity timeout. |
| Offline Session Max Limited | Offline session ki absolute lifetime enforce karne ka option. |
| Offline Session Max | Enabled max-limited offline session ki maximum lifetime. |

### SSO Session Idle vs SSO Session Max

Example settings (sirf learning ke liye):

- SSO Session Idle = 30 minutes
- SSO Session Max = 8 hours

Agar user 10:00 AM par login karta hai aur 30 minutes tak koi aisi activity nahi hoti jo Keycloak ka idle timer reset kare, toh session idle timeout se expire ho sakti hai.

Agar valid refresh token requests har 5 minutes par ho rahi hain, toh idle timer extend ho sakta hai. Lekin 8-hour max limit reach hone par online SSO session ko dobara authenticate karna padega.

**Important:** Tumhari Express API par har request automatically Keycloak session ka idle timer reset nahi karti. Keycloak se authentication ya refresh-token requests relevant idle timers ko reset kar sakti hain. Apni application-level activity tracking alag manage karo.

### Client Session Idle vs Client Session Max

Example:

- SSO Session Max = 8 hours
- ERP365 Client Session Max = 4 hours

ERP365 ki client session 4 hours mein expire ho sakti hai, jabki SSO session abhi valid ho. Lekin application ki next authentication request existing SSO session use karke nayi client session establish kar sakti hai, agar login policy allow karti hai.

Client-specific overrides:

```text
Clients > Select client > Advanced settings
```

Agar optional client idle/max settings zero par hain, Keycloak corresponding realm SSO limits use karta hai. Client-specific session limits ko realm SSO limits se shorter rakhna generally sensible hai.

---

## 4. Access Token, Refresh Token aur ID Token

| Token | Use |
|---|---|
| Access Token | Protected API access karne ke liye. |
| Refresh Token | Token endpoint se naya Access Token lene ke liye, applicable session aur token policy valid hone par. |
| ID Token | OIDC client ko authentication result aur identity claims provide karta hai. |

Access Token expire hona aur Keycloak SSO Session expire hona same baat nahi hai.

Example: Access Token lifespan = 5 minutes aur SSO Session Max = 8 hours. Access Token 5 minutes mein expire ho sakta hai, lekin valid refresh token se naya Access Token obtain kiya ja sakta hai, jab tak relevant session aur refresh token valid hain.

Keycloak settings:

```text
Realm settings > Tokens
```

### Token refresh flow

```mermaid
sequenceDiagram
    participant BE as ERP365 Backend
    participant KC as Keycloak
    BE->>KC: Refresh token (secure token endpoint)
    KC->>KC: Validate token and relevant session
    KC-->>BE: New access token and possibly new refresh token
```

Agar refresh fail hota hai (for example invalid_grant), local authenticated session ko safely invalidate karo aur user ko authentication ke liye redirect karo. Temporary network/server errors ko invalid refresh token se alag handle karo.

Agar refresh token rotation enabled hai, returned refresh token ko securely replace karo aur concurrent refresh requests coordinate karo.

---

## 5. Online session vs Offline session

Normal online access ke liye refresh tokens generally associated online sessions se bound hote hain.

Offline access, jaise baad mein run hone wali background jobs, ke liye Keycloak `offline_access` scope aur appropriate permissions/configuration se offline token issue kar sakta hai.

Offline tokens normal online SSO logout ya online session expiration ke baad bhi usable ho sakte hain. Offline idle timeout, optional offline max lifespan aur revocation policies in par apply hoti hain.

Offline token long-lived credential hai; ise browser localStorage mein store na karo. Sirf actual background-access requirement ke liye issue karo aur server-side securely protect karo.

---

## 6. User Session kahan store hoti hai?

Keycloak 26 mein persistent user sessions default enabled hain.

- User, client aur offline session data database mein persist hota hai.
- Infinispan embedded caches session reads ko optimize karte hain.
- Authentication flow ke dauran temporary authentication session alag manage hoti hai.
- Agar compatible persistent database aur configuration preserve hain, normal server restart ke baad bhi valid online sessions survive kar sakti hain.
- Keycloak 26.8 se volatile (sirf memory-based) user sessions deprecated hain.

Keycloak ke session database aur ERP365 ka Redis session store alag concerns hain.

---

## 7. Logout kaise work karta hai?

| Type | Meaning |
|---|---|
| Local Logout | Tumhari application ka session/cookie invalidate karna. |
| RP-Initiated Logout | Application user ko Keycloak end-session endpoint ke through SSO logout ke liye initiate karti hai. |
| Front-channel Logout | Browser ke through registered applications ko logout notification. |
| Back-channel Logout | Keycloak browser par depend kiye bina configured backend logout URL ko logout notification bhejta hai. |

Admin Console mein:

- Sessions > active sessions dekhna ya terminate karna.
- Users > select user > Sessions > individual user's sessions.
- Clients > select client > Sessions > client sessions.

Keycloak session terminate hone ke baad associated online refresh tokens generally usable nahi rehte.

**Important:** Pehle issue hua self-contained JWT Access Token, agar API sirf offline signature aur expiry validate karti hai, apne expiration tak accepted reh sakta hai. Immediate revocation ke liye API ko suitable session-aware authorization/introspection ya logout-driven revocation mechanism chahiye. Back-channel logout implement karte waqt logout token ki signature, issuer, audience aur logout-specific claims validate karna zaroori hai.

---

## 8. ERP365 ke liye recommended architecture

```mermaid
flowchart LR
    A[React Browser] <-->|HttpOnly Session Cookie| B[Node.js Express Backend]
    B <-->|App session| C[Redis]
    B <-->|OIDC PKCE and secure tokens| D[Keycloak]
    D <-->|Persistent user sessions| E[Keycloak Database]
```

Tumhare backend-managed OIDC implementation mein:

1. Login request par temporary PKCE verifier, state aur nonce per-browser session mein securely store karo.
2. Keycloak callback par state, PKCE aur OIDC token validations complete karo.
3. Keycloak subject (`sub`) ko issuer (`iss`) ke saath apne ERP user se map karo.
4. ERP365 ka local session create karke browser ko HttpOnly, Secure cookie do (production HTTPS par).
5. Keycloak tokens backend par protected store mein rakho; API authorization mein issuer, audience, signature, expiry aur ERP tenant/company access check karo.
6. Zarurat par refresh token use karo; local inactivity timeout aur absolute timeout enforce karo.
7. Logout par local session aur cookie invalidate karo; agar global SSO logout chahiye toh Keycloak logout flow bhi initiate karo.

Keycloak mein logged-in hona automatically ERP365 ke kisi tenant/company ke access ka proof nahi hai. ERP365 ki company-level authorization separately maintain karo.

Production cookie settings ko actual frontend/backend origins aur CSRF protection ke according configure karo.

---

## 9. Learning order

1. Authentication Session
2. SSO User Session
3. Client Session
4. SSO Session Idle and Max
5. Client Session Idle and Max
6. Access Token and Refresh Token
7. Token Refresh and Rotation
8. Session Revocation and Logout
9. Offline Session
10. Persistent Sessions and Caching

## 10. Official documentation

- [Managing User Sessions](https://www.keycloak.org/docs/latest/server_admin/#_sessions)
- [Session and Token Timeouts](https://www.keycloak.org/docs/latest/server_admin/#_timeouts)
- [Offline Access](https://www.keycloak.org/docs/latest/server_admin/#_offline-access)
- [Keycloak Server Administration Guide](https://www.keycloak.org/docs/latest/server_admin/)
- [Configuring Distributed Caches](https://www.keycloak.org/server/caching)
- [Storing Sessions in Keycloak 26](https://www.keycloak.org/2024/12/storing-sessions-in-kc26)
- [Securing applications with OpenID Connect](https://www.keycloak.org/securing-apps/oidc-layers)

Settings ke example values learning ke liye hain, production defaults ya universal recommendation nahi. Actual requirements aur threat model ke hisaab se timeout configure aur test karo.
