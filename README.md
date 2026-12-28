# Hot Mess Express

> **WARNING: This application is intentionally insecure.** It exists to benchmark and demo SAST, SCA and DAST tools and for security training. Never deploy it to a shared network or the internet, and never put real data or credentials in it. The backend binds to `127.0.0.1` by default. Keep it that way. All secrets in the repo are fake.

Java 17+ (Spring Boot 2.6.3) API plus a React 17 / Vite UI.

## Run

```bash
# backend (http://127.0.0.1:8080)
cd backend && mvn spring-boot:run

# frontend (http://127.0.0.1:5173)
cd frontend && npm install && npm run dev
```

### Docker

```bash
docker compose up -d --build    # UI: http://127.0.0.1:5173, API: http://127.0.0.1:8081
docker compose down
```

Ports are published on loopback only. The `.github/workflows/publish.yml` workflow pushes `hot-mess-express-backend` and `hot-mess-express-frontend` to GHCR on every push to `main`. GHCR packages are private by default. Leave them private, because these images contain deliberately exploitable code.

## Scan

```bash
# SCA
cd backend  && mvn org.owasp:dependency-check-maven:check   # or: trivy fs ., grype dir:.
cd frontend && npm audit                                     # or: osv-scanner, snyk test
# SAST
semgrep --config auto .     # or CodeQL, SonarQube, SpotBugs + find-sec-bugs
# Secrets
gitleaks detect --no-git -s .
```

## Vulnerable dependencies (SCA)

| Component | Version | Notable issues |
|---|---|---|
| spring-boot / spring-framework | 2.6.3 / 5.3.15 | CVE-2022-22965 (Spring4Shell, when run as WAR on Tomcat/JDK9+), CVE-2022-22963, SpEL DoS |
| log4j-core | 2.14.1 | CVE-2021-44228 (Log4Shell), CVE-2021-45046 |
| jackson-databind | 2.10.0 | CVE-2020-36518, CVE-2020-10650, CVE-2020-25649 and more |
| snakeyaml | 1.26 | CVE-2022-1471 and DoS CVEs |
| fastjson | 1.2.24 | CVE-2017-18349 (RCE) |
| commons-collections | 3.2.1 | CVE-2015-7501 (gadget chains) |
| commons-text | 1.9 | CVE-2022-42889 (Text4Shell) |
| commons-fileupload | 1.3.1 | CVE-2016-1000031, CVE-2014-0050 |
| xstream | 1.4.17 | CVE-2021-39144 family |
| h2 | 1.4.199 | CVE-2021-42392, console RCE |
| jjwt | 0.9.0 | outdated, weak defaults |
| lodash | 4.17.15 | CVE-2020-8203, CVE-2021-23337, CVE-2020-28500 |
| axios | 0.21.0 | CVE-2020-28168 (SSRF), CVE-2021-3749 (ReDoS) |
| marked | 0.3.5 | ReDoS and XSS CVEs |
| jquery | 2.2.4 / 1.12.4 (CDN) | CVE-2015-9251, CVE-2019-11358, CVE-2020-11022/11023 |
| minimist | 1.2.0 | CVE-2020-7598, CVE-2021-44906 (prototype pollution) |
| moment | 2.19.2 | CVE-2017-18214 (ReDoS), CVE-2022-24785 |
| node-fetch | 2.6.0 | CVE-2020-15168, CVE-2022-0235 |
| serialize-javascript | 2.1.0 | CVE-2020-7660 |
| handlebars | 4.0.11 | CVE-2019-19919 and more (prototype pollution, RCE) |
| jsonwebtoken | 8.5.0 | CVE-2022-23529 family |
| xmldom | 0.1.27 | CVE-2021-21366, CVE-2022-39353 |
| vite | 2.9.18 | CVE-2023-34092 and other dev-server file read issues |

Exact CVE mapping depends on your scanner's database. Check results rather than relying on this table.

## Code weaknesses (SAST)

| Where | CWE | Issue |
|---|---|---|
| `AuthController.login`, `ProductController.search/user` | 89 | SQL injection |
| `AuthController` | 798, 347, 256, 759, 330, 640, 203, 307, 532, 915, 1004, 614 | hardcoded JWT secret, weak token, MD5 passwords, predictable reset token, user enumeration, no lockout, credential logging, mass assignment, insecure cookie |
| `ProductController` | 639, 862, 306, 352, 79 | IDOR, missing authorization, CSRF, stored XSS |
| `UtilityController.ping` | 78 | command injection |
| `UtilityController.file/upload/unzip` | 22, 434 | path traversal, unrestricted upload, Zip Slip |
| `UtilityController.xml` | 611 | XXE |
| `UtilityController.deserialize/xstream/yaml/fastjson` | 502 | insecure deserialization |
| `UtilityController.fetch` | 918 | SSRF |
| `UtilityController.redirect` | 601 | open redirect |
| `UtilityController.greet` | 79 | reflected XSS |
| `UtilityController.calc/template` | 917, 94 | SpEL injection, Text4Shell |
| `UtilityController.log` | 117 | log injection, Log4Shell trigger |
| `UtilityController.validate` | 1333 | ReDoS |
| `UtilityController.debug/handle` | 200, 209 | env and stack trace leakage |
| `CryptoUtil` | 327, 328, 330, 798 | MD5, SHA-1, DES/ECB, static key, weak PRNG |
| `SecurityConfig` | 942, 295 | wildcard CORS with credentials, trust-all TLS |
| `application.properties` | 798, 489, 200, 614 | secrets, H2 console, open actuator, verbose errors |
| `frontend/src/**` | 79, 95, 94, 345, 346, 922, 312, 532, 601, 1022, 829, 540, 798 | dangerouslySetInnerHTML, innerHTML, eval, postMessage, localStorage tokens, secrets in bundle, no SRI, source maps, prototype pollution |

## Notes

- No Spring Security is configured, so every endpoint is unauthenticated.
- Spring4Shell only triggers with WAR deployment on external Tomcat. In embedded-jar mode scanners will still flag the library version.
- Log4Shell on JDK 17 is limited by default JNDI trust settings, but scanners still flag it.
