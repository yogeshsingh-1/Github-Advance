# Dependency Vulnerability

## 1. What is Dependency Vulnerability?

Dependency Vulnerability ek security weakness hoti hai jo application mein use hone wali third-party library, package ya framework ke andar present hoti hai.

Agar hamara application code secure hai, lekin koi installed dependency vulnerable hai, toh application bhi us weakness se affect ho sakta hai.

## 2. Example

Node.js application mein hum Express, Sequelize, Multer aur doosre npm packages use karte hain. Agar kisi installed version mein security vulnerability discover hoti hai, toh usse use karne wala application bhi risk mein ho sakta hai. Actual risk vulnerability aur application mein package ke usage par depend karta hai.

```text
Node.js Application
    |
    +-- Package A (Direct Dependency)
    |      |
    |      +-- Package B (Transitive Dependency)
    |             |
    |             +-- Security Vulnerability
    |
    +-- Package C
```

## 3. Types of Dependencies

| Type | Explanation |
| --- | --- |
| Direct Dependency | Package jise hum directly project mein install karte hain. |
| Transitive Dependency | Package jise hamari koi dependency internally use karti hai. |
| Development Dependency | Package jo development, testing ya build ke liye use hota hai. |

Direct aur transitive dono dependencies vulnerable ho sakti hain. Development dependencies bhi build environment aur software supply chain ko affect kar sakti hain.

## 4. Causes

- Vulnerable package versions use karna.
- Security patches install na karna.
- Unmaintained libraries use karna.
- Transitive dependencies ko monitor na karna.
- Untrusted packages install karna (ye software supply chain ka bhi risk hai).

Note: Har outdated package vulnerable nahi hota, aur latest version bhi vulnerability-free hone ki guarantee nahi deta.

## 5. Risks

- Sensitive data leakage.
- Unauthorized access.
- Denial of Service (DoS).
- Authentication ya authorization weaknesses.
- Remote Code Execution (RCE), kuch specific vulnerabilities mein.

## 6. How to Detect Dependency Vulnerabilities in Node.js?

### npm audit

Installed dependency tree mein known vulnerabilities check karta hai aur report generate karta hai.

```bash
npm audit
```

### Check only production dependencies

```bash
npm audit --omit=dev
```

### Check outdated packages

```bash
npm outdated
```

Ye outdated versions identify karta hai, security vulnerabilities detect karne ka replacement nahi hai.

### Check dependency tree

```bash
npm ls --all
```

### Find why a particular dependency is installed

```bash
npm explain <package-name>
```

## 7. Vulnerability Severity Levels

| Severity | Meaning |
| --- | --- |
| Low | Relatively low security impact. |
| Moderate | Significant impact under certain conditions. |
| High | Serious security impact. |
| Critical | Potentially very severe security impact; urgent review required. |

Severity ke saath application mein vulnerable code reachable hai ya nahi, exposure aur business impact bhi evaluate karo.

## 8. How to Fix Dependency Vulnerabilities?

### Step 1: Scan dependencies

```bash
npm audit
```

### Step 2: Preview available automatic fixes

```bash
npm audit fix --dry-run
```

### Step 3: Apply available compatible fixes

```bash
npm audit fix
```

Ye available compatible updates apply karne ki koshish karta hai. Har vulnerability automatically fix nahi hoti.

### Step 4: Manually update affected package

```bash
npm install <package-name>@<patched-version>
```

Transitive dependency ke liye pehle parent package ka patched version check karo. Agar fix available nahi hai, toh package replace karne ya temporary mitigation ka assessment karo.

### Step 5: Run tests and scan again

```bash
npm test
npm audit
```

### Warning: npm audit fix --force

```bash
npm audit fix --force
```

Ye configured version range ke bahar updates, including major version upgrades, install kar sakta hai. Isse breaking changes aa sakte hain. Production project mein bina review aur testing ke use mat karo.

## 9. Production Best Practices

- Unnecessary dependencies remove karo.
- Trusted aur actively maintained packages prefer karo.
- `package-lock.json` ko Git mein commit karo.
- CI/CD mein reproducible installation ke liye `npm ci` use karo.
- Regular security audits run karo.
- Updates ko staging environment mein test karo.
- GitHub Dependabot, Snyk ya OSV-Scanner jaise tools se dependency monitoring karo.
- Security advisories ko review karo aur critical issues prioritize karo.

Example CI security check:

```bash
npm ci
npm audit --audit-level=high
npm test
```

`--audit-level=high` audit ka failure threshold set karta hai; lower severity findings ko report se hide nahi karta. Network ya registry errors bhi audit fail kar sakte hain.

## 10. Limitations of npm audit

- Mainly known aur reported vulnerabilities detect karta hai.
- Unknown vulnerabilities ya har malicious package ko detect karne ki guarantee nahi deta.
- Application ke custom code ko security vulnerabilities ke liye scan nahi karta.
- Zero reported vulnerabilities ka matlab application completely secure nahi hai.

## 11. Important Terms

- **CVE:** Publicly identified vulnerability ka unique identifier.
- **CVSS:** Vulnerability ki technical severity assess karne ka scoring system.
- **SCA (Software Composition Analysis):** Third-party components aur dependencies ka security analysis.
- **Security Patch:** Vulnerability fix karne wala software update.
- **Software Supply Chain Security:** Dependencies, build tools aur software delivery process ko secure rakhna.

## 12. Summary

Dependency Vulnerability ka matlab hai application mein use hone wali dependency ke andar security weakness hona. Isse prevent ya reduce karne ke liye dependencies ko regularly audit, update, review aur test karna chahiye.

## References

- [npm audit documentation](https://docs.npmjs.com/cli/commands/npm-audit/)
- [npm dependency security audit guide](https://docs.npmjs.com/auditing-package-dependencies-for-security-vulnerabilities/)
