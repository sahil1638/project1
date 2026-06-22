# Security & Access Document — Label B2B Platform

## Overview
This document defines the security and access model for the Label B2B Platform described in the uploaded requirements. The platform has a shared authentication system for Admin, Salesperson, and Customer users, with separate Admin and Customer panels, customer self-registration, admin-created internal users, internal stock visibility, and order lifecycle management.[file:11]

Where the source requirements are explicit, this document treats those points as confirmed system behavior.[file:11] Where the source is silent, this document applies recommended defaults aligned with common SaaS security practice and clearly marks them as **Recommended default**.[file:11]

## 1. Authentication Strategy
The platform uses a single login experience for Admin, Salesperson, and Customer users, and redirects authenticated users based on user type after successful login.[file:11] Customer self-registration is allowed, while Admin and Salesperson accounts are created only from the Admin Panel.[file:11]

### Confirmed requirements
- One shared login form exists for Admin, Salesperson, and Customer users.[file:11]
- Customer registration is enabled.[file:11]
- Admin and Salesperson users are created internally from the Users module.[file:11]
- Customer self-registration creates an auth user with user type `Customer` and status `Request`, and the customer cannot access the system until an admin approves the account.[file:11]
- Customers created manually by Admin are created as auth users with status `Approved` and can log in immediately.[file:11]

### Recommended default
- Use Supabase Auth as the identity provider for all user types, with email/password as the primary login method because the requirements include email address and password for all users.[file:11]
- Use optional mobile-number verification only as a future enhancement, not as the primary sign-in factor, unless the business later requires OTP-based login.
- Use secure session cookies managed server-side by Next.js App Router integrations, rather than storing bearer tokens in browser local storage.
- Use short-lived access tokens and rotating refresh tokens managed by the auth provider.
- Enforce password policy: minimum 12 characters for internal users, minimum 10 characters for customers, block common/breached passwords, and require reset on suspected compromise.
- Require email verification for customer self-registration before approval workflow is completed.
- Add optional MFA for Admin and Salesperson users at launch or in phase 1.5; MFA for Customers can remain optional unless risk increases.
- Force reauthentication for sensitive actions such as changing email, resetting password, or exporting reports containing customer data.

### Session management
- Session idle timeout: 30 minutes for Admin and Salesperson; 60 minutes for Customers. **Recommended default**.
- Absolute session lifetime: 8 hours for internal users, 7 days for remembered customer sessions. **Recommended default**.
- Invalidate refresh tokens on logout, password reset, user disablement, or role/status changes. **Recommended default**.
- Prevent login for disabled users and for customers whose status remains `Request`.[file:11]
- Maintain server-side checks on every protected route so panel routing is based on current role and status, not only on client-side navigation. **Recommended default**.

### Token handling
- Use JWT access tokens issued by Supabase Auth and validated on the server for API and data access. **Recommended default**.
- Put role and account status claims in a controlled profile/authorization lookup rather than trusting editable client fields. **Recommended default**.
- Never expose service-role keys to the browser. **Recommended default**.
- Store secrets only in server environments and Edge Functions. **Recommended default**.

## 2. Authorization & Role-Based Access Control (RBAC)
The requirements explicitly define three user types: Admin, Salesperson, and Customer.[file:11] They also state that stock visibility is limited to Admin and Salesperson, customers can view only their own profile information, and Admin/Salesperson manage internal modules while Customers use the customer-facing modules.[file:11]

### Roles
- **Admin** — Full internal platform management role.[file:11]
- **Salesperson** — Internal operational role with access to business modules needed to manage products, stock, customers, and orders.[file:11]
- **Customer** — External buyer role with access only to self-service customer functions.[file:11]

### Access rules
- Admin and Salesperson can access the Admin Panel modules: Users, Masters, Products, Stock Management, Customers, Orders, and Reports.[file:11]
- Customer can access only the Customer Panel modules: Profile, Products, Cart, Fixed Product Orders, Custom Order Form, and Orders.[file:11]
- Customer profile access is read-only and limited to that customer’s own profile.[file:11]
- Stock visibility is restricted to Admin and Salesperson and is never shown to Customers.[file:11]
- Customer orders are not constrained by stock and should not expose stock values in UI or API responses.[file:11]

### Permission matrix
| Module / Action | Admin | Salesperson | Customer |
|---|---|---|---|
| Login | Allow [file:11] | Allow [file:11] | Allow if approved [file:11] |
| Customer self-registration | No | No | Allow [file:11] |
| Create internal users | Allow [file:11] | Deny — **Recommended default** | Deny |
| Edit internal users | Allow [file:11] | Deny — **Recommended default** | Deny |
| Enable/disable internal users | Allow [file:11] | Deny — **Recommended default** | Deny |
| View users module | Allow [file:11] | Deny — **Recommended default** | Deny |
| Manage masters | Allow [file:11] | Allow [file:11] | Deny |
| Manage products | Allow [file:11] | Allow [file:11] | Deny |
| View product list/details | Allow [file:11] | Allow [file:11] | Allow [file:11] |
| View stock | Allow [file:11] | Allow [file:11] | Deny [file:11] |
| Update stock | Allow [file:11] | Allow [file:11] | Deny [file:11] |
| View customers | Allow [file:11] | Allow [file:11] | Deny |
| Approve customer registrations | Allow [file:11] | Allow — **Recommended default** | Deny |
| Add customers manually | Allow [file:11] | Allow — **Recommended default** | Deny |
| Enable/disable customer login | Allow [file:11] | Allow — **Recommended default** | Deny |
| View all orders | Allow [file:11] | Allow [file:11] | Deny |
| Approve orders | Allow [file:11] | Allow [file:11] | Deny |
| Update order status | Allow [file:11] | Allow [file:11] | Deny |
| View own orders | Optional [file:11] | Optional [file:11] | Allow [file:11] |
| Create fixed product order | Deny | Deny | Allow [file:11] |
| Create custom order request | Deny | Deny | Allow [file:11] |
| Manage cart | Deny | Deny | Allow [file:11] |
| View reports | Allow [file:11] | Allow [file:11] | Deny |
| Export reports (CSV) | Allow — **Recommended default** | Allow — **Recommended default** | Deny |

### Authorization enforcement model
- Enforce RBAC in three layers: UI navigation guards, application service checks, and database Row-Level Security (RLS). **Recommended default**.
- Every row containing customer-owned data must include a tenant/customer identifier and an ownership policy so Customers can access only their own records. **Recommended default**.
- Internal roles should bypass customer ownership restrictions only through explicit RLS policies, not through hidden frontend logic. **Recommended default**.
- Disabled users must fail authorization even if they still hold a valid session token. **Recommended default**.

## 3. Data Privacy & Compliance
The requirements include personal and company information such as mobile number, name, company name, GST number, email address, and password-related account handling for customers and internal users.[file:11] This means the platform processes personally identifiable information (PII) and must apply privacy controls even if no jurisdiction-specific policy has yet been written.[file:11]

### Data classification
- **Authentication data**: email address, password hash, login metadata. Passwords must never be stored in application tables. **Recommended default**.
- **PII**: name, mobile number, email address.[file:11]
- **Business-sensitive data**: company name, GST number, order history, custom order notes, stock levels, customer approvals, internal reports.[file:11]

### GDPR and privacy posture
- Treat GDPR-style principles as the baseline operational model: data minimization, purpose limitation, access control, retention limits, and user data rights. **Recommended default**.
- Publish a privacy notice explaining what data is collected, why it is used, who can access it, and how long it is retained. **Recommended default**.
- Support data subject workflows for access, correction, and deletion requests where legally permissible. **Recommended default**.
- Keep customer approval comments and operational notes professional and business-relevant only. **Recommended default**.

### PII handling
- Encrypt data in transit with HTTPS/TLS everywhere. **Recommended default**.
- Encrypt data at rest using managed database/storage encryption provided by the cloud platform. **Recommended default**.
- Restrict PII access to need-to-know users; for example, Customers can view only their own profile, while internal users can access customer records for operational purposes.[file:11]
- Mask sensitive fields in logs, exports, and support tooling; passwords, tokens, secrets, and full reset links must never appear in logs. **Recommended default**.
- Consider masking mobile number and email in list screens where full values are not operationally required. **Recommended default**.

### Data retention policy
- Customer account records: retain while account is active and for 7 years after closure if needed for business/legal recordkeeping; otherwise shorten based on local law. **Recommended default**.
- Orders and status history: retain for 7 years as business records. **Recommended default**.
- Registration requests not approved: delete or anonymize after 90 days unless manually extended for review. **Recommended default**.
- Auth/session logs: retain 12 months. **Recommended default**.
- Security/audit logs: retain 12 to 24 months based on storage and compliance needs. **Recommended default**.
- Backups: apply rolling retention such as 35 days operational backup plus monthly snapshots if required. **Recommended default**.

## 4. API Security
The PDF does not define a public API standard, but the application will necessarily expose server actions, route handlers, or backend APIs to support authentication, product browsing, cart actions, customer registration, order placement, approvals, and reporting.[file:11] These interfaces should be secured consistently regardless of whether they are implemented as REST endpoints, server actions, or Supabase-backed data operations. **Recommended default**.

### Required controls
- Enforce HTTPS on all environments; redirect HTTP to HTTPS. **Recommended default**.
- Validate and sanitize all inputs on the server, especially registration fields, product data, stock updates, custom order notes, and order quantity fields.[file:11]
- Use schema validation for every write operation, for example with Zod or equivalent. **Recommended default**.
- Apply output encoding to avoid XSS when rendering user-provided fields such as Additional Notes in custom orders.[file:11]
- Enforce CSRF protections for cookie-authenticated browser actions. **Recommended default**.
- Use strict CORS with an allowlist of known frontend origins; do not use wildcard origins on privileged APIs. **Recommended default**.
- Return generic authentication errors to avoid username enumeration. **Recommended default**.

### Rate limiting
- Login endpoint: 5 to 10 attempts per IP and account per 15 minutes, with progressive backoff. **Recommended default**.
- Registration endpoint: moderate rate limit plus CAPTCHA after abuse thresholds. **Recommended default**.
- Password reset and OTP-related endpoints: aggressive rate limiting. **Recommended default**.
- Order placement and cart mutation endpoints: per-user throttling to reduce abuse and accidental repeats. **Recommended default**.
- Report export endpoints: lower rate limits and strict role checks due to data sensitivity. **Recommended default**.

### API design constraints
- Never trust role or status values sent by the client; derive them from the authenticated session and database. **Recommended default**.
- Prevent mass assignment by whitelisting allowed fields for each mutation. **Recommended default**.
- Use idempotency controls for order placement to prevent duplicate orders from retries or double-clicks. **Recommended default**.

## 5. Infrastructure Security
The source document is silent on runtime infrastructure, so this section defines a secure baseline for a Next.js plus Supabase deployment. **Recommended default**.

### Secrets management
- Store Supabase service keys, SMTP keys, webhook secrets, and any third-party credentials only in managed secret stores or deployment environment variables. **Recommended default**.
- Never expose service-role credentials to client bundles or browser runtime. **Recommended default**.
- Rotate secrets on a defined schedule and immediately after suspected compromise. **Recommended default**.
- Separate secrets by environment and by privilege level. **Recommended default**.

### Environment isolation
- Maintain separate Development, Staging, and Production environments with separate databases, storage buckets, and auth configurations. **Recommended default**.
- Do not use production data in lower environments unless anonymized. **Recommended default**.
- Restrict who can deploy to production and who can access production logs or dashboards. **Recommended default**.

### Network and edge protections
- Allow inbound traffic only through HTTPS from the application edge or reverse proxy. **Recommended default**.
- Restrict database access to platform-managed channels and approved admin IPs/VPN paths where possible. **Recommended default**.
- Use WAF/CDN protections for common attacks such as bot abuse, credential stuffing, and volumetric spikes. **Recommended default**.
- Apply firewall or security-group rules with least privilege for all supporting services. **Recommended default**.

### Platform hardening
- Enable security headers: HSTS, CSP, X-Frame-Options or frame-ancestors, X-Content-Type-Options, and Referrer-Policy. **Recommended default**.
- Keep object storage buckets private by default; issue signed URLs only when needed. **Recommended default**.
- Restrict admin/reporting routes through server-side authorization checks and never expose them by client-only hiding. **Recommended default**.

## 6. Audit Logging
The PDF does not mention audit logging, but the platform has approval workflows, account enable/disable actions, stock visibility restrictions, and order status changes, which all warrant auditability.[file:11]

### Events to log
- Authentication events: login success/failure, logout, password reset request, password change, MFA enrollment/change, session revocation. **Recommended default**.
- User administration: create/edit/enable/disable Admin, Salesperson, and Customer accounts.[file:11]
- Customer approval events: registration submitted, approved, rejected, disabled, re-enabled.[file:11]
- Authorization failures: denied access to module, route, API, or row-level data. **Recommended default**.
- Master and product changes: add/edit/delete of paper type, paper color, core size, label size, products, and winding definitions.[file:11]
- Stock changes: every stock quantity update, including before/after values and actor identity.[file:11]
- Order events: order creation, approval, status transitions, cancellations, dispatch, delivery updates, export actions.[file:11]
- Report access: report generation and CSV export events. **Recommended default**.
- Security events: unusual login behavior, token revocation, secret rotation, policy changes, and backup restore operations. **Recommended default**.

### Log content standard
Each audit record should include:
- Timestamp in UTC. **Recommended default**.
- Actor user ID and role. **Recommended default**.
- Target entity type and ID. **Recommended default**.
- Action performed. **Recommended default**.
- Before and after values for sensitive changes where practical. **Recommended default**.
- Source IP, user agent, request ID/correlation ID. **Recommended default**.
- Outcome: success, denied, failed, or partial. **Recommended default**.

### Retention and alerting
- Keep security and audit logs immutable where possible and restrict deletion access. **Recommended default**.
- Retain high-value audit logs for at least 12 months; 24 months is preferred for internal investigations. **Recommended default**.
- Alert on repeated failed logins, suspicious admin actions, mass exports, unexpected role changes, and bulk stock/order modifications. **Recommended default**.

## 7. Vulnerability Management
The source requirements do not define a security testing process, so the following lifecycle is the recommended baseline. **Recommended default**.

### Preventive controls
- Enable dependency scanning for application packages and CI pipelines on every merge request. **Recommended default**.
- Use SAST tooling for common code issues and secret scanning for accidental credential commits. **Recommended default**.
- Scan infrastructure/configuration where applicable, including deployment settings and storage exposure. **Recommended default**.

### Testing approach
- Run automated dependency and code scanning continuously. **Recommended default**.
- Perform authenticated penetration testing before production launch and after major auth, RBAC, reporting, or order workflow changes. **Recommended default**.
- Include tests for privilege escalation, insecure direct object reference, broken approval workflows, stock data exposure to Customers, CSV export abuse, and custom order input injection. **Recommended default**.
- Re-test after fixes and track remediation to closure. **Recommended default**.

### Patch policy
- Critical vulnerabilities: remediate within 48 hours. **Recommended default**.
- High vulnerabilities: remediate within 7 days. **Recommended default**.
- Medium vulnerabilities: remediate within 30 days. **Recommended default**.
- Low vulnerabilities: remediate in routine maintenance cycles. **Recommended default**.

## 8. Incident Response Plan
The system handles customer identities, company details, order history, and internal stock data, so a structured incident response process is required even if no formal SOC exists yet.[file:11]

### Incident lifecycle
1. **Detection** — identify suspicious activity through alerts, failed-login spikes, anomaly detection, user reports, or cloud-platform notifications. **Recommended default**.
2. **Triage** — classify severity, affected systems, user impact, and whether PII or business-sensitive data may be involved. **Recommended default**.
3. **Containment** — revoke compromised sessions, disable impacted users, rotate secrets, block malicious IPs, and temporarily suspend risky workflows such as exports if needed. **Recommended default**.
4. **Eradication** — remove malicious code or access paths, patch vulnerabilities, correct policies, and validate environment integrity. **Recommended default**.
5. **Recovery** — restore trusted services, monitor closely, re-enable functions in phases, and verify data correctness from backups or audit trails. **Recommended default**.
6. **Communication** — notify internal stakeholders promptly; notify affected customers and regulators where legally required. **Recommended default**.
7. **Post-incident review** — document root cause, timeline, impact, corrective actions, and follow-up owners. **Recommended default**.

### Minimum breach playbook
- Freeze privileged administrative actions if compromise is suspected. **Recommended default**.
- Revoke all active sessions for affected users or globally if auth compromise is possible. **Recommended default**.
- Rotate Supabase keys, SMTP credentials, webhook secrets, and deployment credentials if exposure is suspected. **Recommended default**.
- Review audit trails for account approvals, stock changes, order changes, and exports around the incident window.[file:11]
- Validate backup recoverability before making destructive remediation changes. **Recommended default**.
- Preserve forensic evidence and avoid overwriting logs. **Recommended default**.

## Implementation priorities
The following controls should be treated as minimum launch requirements for this platform:
- Shared authentication with approval-aware login enforcement for Customers.[file:11]
- RBAC enforced in UI, server logic, and database RLS. **Recommended default**.
- Stock visibility restricted to Admin and Salesperson only.[file:11]
- Secure session handling with server-managed cookies and no client exposure of privileged keys. **Recommended default**.
- Audit logging for user management, approvals, stock updates, order approvals, and report exports.[file:11]
- Environment separation, secrets management, and HTTPS-only deployment. **Recommended default**.
- Automated dependency scanning and pre-launch penetration testing. **Recommended default**.
- A written incident response runbook owned by named internal staff. **Recommended default**.

## Open decisions to confirm
The following points are not fixed by the source requirements and should be confirmed during architecture finalization:
- Whether Salesperson can approve customer registrations and disable customer logins, or whether those actions remain Admin-only. **Recommended default currently allows Salesperson for customer operational management except internal user administration**.
- Whether MFA is mandatory for internal users at launch or deferred to a later phase.
- The exact legal retention period required for customer and order data in the operating jurisdiction.
- Whether report exports need field-level masking for GST, email, and mobile number.
- Whether custom order notes may include file attachments in a future release, which would introduce additional malware scanning and storage controls.
