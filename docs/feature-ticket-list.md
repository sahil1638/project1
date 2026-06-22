# Feature Ticket List — Label B2B Platform

This ticket list breaks the full product into implementable work items across frontend, backend, database, integrations, and DevOps/infrastructure. It is based on the uploaded requirements for a two-panel Label B2B Platform with shared authentication, Admin and Customer modules, fixed and custom orders, stock management, customer approvals, and reporting.[file:11]

Where the source PDF defines explicit behavior, tickets below reflect that behavior directly.[file:11] Where implementation work is implied but not spelled out, tickets are included as necessary delivery tasks to make the product functional and deployable. Those implied tickets are still grounded in the described system structure, user roles, data fields, and workflows.[file:11]

## Epic: Platform Foundation

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority (P0/P1/P2) | Estimated Effort (S/M/L) | Dependencies |
|---|---|---|---|---|---|---|---|
| PF-001 | Platform Foundation | Product monorepo/app scaffold | As a developer, I need the project scaffolded so that Admin and Customer panels can be built in one web app. | Next.js app initialized; TypeScript configured; routing structure created for public, admin, and customer areas; linting and formatting configured. | P0 | M | None |
| PF-002 | Platform Foundation | Environment configuration | As a developer, I need environment-specific configuration so that local, staging, and production setups are manageable. | `.env` structure defined; required variables documented; app boots correctly per environment; no secrets hardcoded. | P0 | S | PF-001 |
| PF-003 | Platform Foundation | Shared application shell | As a user, I need consistent navigation and layout so that I can move through the system predictably. | Public layout created; protected layout created; admin sidebar and customer navigation shells implemented; logout entry available. | P0 | M | PF-001 |
| PF-004 | Platform Foundation | Role-based routing guards | As a platform owner, I need protected routing so that Admin, Salesperson, and Customer users only access their permitted areas. | Unauthorized users are redirected; role checks enforced on protected routes; pending customers are blocked from approved-only areas. | P0 | M | PF-001, AUTH-005 |
| PF-005 | Platform Foundation | Global error/loading boundary | As a user, I need clear app-wide loading and fallback states so that failures do not break the experience silently. | Global loading UI exists; error boundary exists; unknown route page exists; retry path available where appropriate. | P1 | S | PF-001 |
| PF-006 | Platform Foundation | Shared notification/toast system | As a user, I need action feedback so that I know whether create, edit, approve, or update actions succeeded. | Reusable toast/alert component exists; success and error states supported; forms can trigger feedback consistently. | P1 | S | PF-003 |

## Epic: Authentication & Access

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| AUTH-001 | Authentication & Access | Supabase Auth integration | As a developer, I need a common auth layer so that all users authenticate through one system. | Supabase project connected; auth client/server helpers configured; session retrieval works in protected routes. | P0 | M | PF-001, PF-002 |
| AUTH-002 | Authentication & Access | Shared login UI | As an Admin, Salesperson, or Customer, I need one login form so that I can access the correct panel after authentication.[file:11] | Login screen built; email/password submission works; invalid credentials show error; role-based redirect occurs after login.[file:11] | P0 | M | AUTH-001 |
| AUTH-003 | Authentication & Access | Customer self-registration UI | As a Customer, I need to register myself so that I can request access to the platform.[file:11] | Registration form includes mobile number, name, company name, GST number, email, password; all fields mandatory; client validation works.[file:11] | P0 | M | AUTH-001 |
| AUTH-004 | Authentication & Access | Customer registration backend flow | As a platform owner, I need customer signups to create auth users in `Request` state so that admin approval controls access.[file:11] | Signup creates auth user; profile/user record stores `Customer` type and `Request` status; login remains blocked until approval.[file:11] | P0 | M | AUTH-001, DB-001 |
| AUTH-005 | Authentication & Access | Role and status based redirect logic | As a user, I need the system to redirect me correctly after login so that I land in the correct panel.[file:11] | Admin routed to Admin Panel; Salesperson routed to Admin Panel; approved Customer routed to Customer Panel; request-status customer sees pending state.[file:11] | P0 | S | AUTH-002, AUTH-004 |
| AUTH-006 | Authentication & Access | Pending approval screen | As a newly registered Customer, I need a clear pending state so that I understand why I cannot access the platform yet.[file:11] | Dedicated screen/message shown for `Request` customers; no protected customer pages are accessible. | P0 | S | AUTH-004 |
| AUTH-007 | Authentication & Access | Logout flow | As a user, I need to log out securely so that my session ends when I leave the platform. | Logout action clears session; protected routes become inaccessible; user returns to login page. | P0 | S | AUTH-001 |
| AUTH-008 | Authentication & Access | Password reset flow | As a user, I need a password recovery path so that I can regain access if I forget my password. | Forgot password request screen exists; reset flow works; updated password allows login. | P1 | M | AUTH-001 |
| AUTH-009 | Authentication & Access | RBAC enforcement middleware | As a platform owner, I need role checks enforced centrally so that unauthorized access is blocked consistently. | Middleware/layout checks exist; admin-only and internal-only routes enforced; customers cannot access admin modules. | P0 | M | AUTH-001, DB-009 |

## Epic: Database & Core Schema

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| DB-001 | Database & Core Schema | Core user profile schema | As a developer, I need user profile tables so that roles, statuses, and business fields are stored beyond auth records.[file:11] | Table created for user profile/account metadata; fields include mobile, name, company name, GST, email, user type, status, enabled flag. | P0 | M | PF-001 |
| DB-002 | Database & Core Schema | Master data schema | As a developer, I need master tables so that products can reference standardized values.[file:11] | Tables created for paper types, paper colors, core sizes, label sizes, winding types; constraints and timestamps included. | P0 | M | PF-001 |
| DB-003 | Database & Core Schema | Product schema | As a developer, I need product tables so that catalog records can store all required label properties.[file:11] | Product table includes material, label size, UPS, core size, winding type, rolls per box, labels per roll; FK relationships established. | P0 | M | DB-002 |
| DB-004 | Database & Core Schema | Stock schema | As a developer, I need stock records so that internal inventory can be maintained in roll count.[file:11] | Stock table created; product-linked quantity stored in rolls; derived box quantity computable from product rolls-per-box. | P0 | S | DB-003 |
| DB-005 | Database & Core Schema | Customer account schema | As a developer, I need customer-specific records so that approvals, login status, and company details are tracked.[file:11] | Customer records linked to auth/profile; status supports `Request` and `Approved`; enabled/disabled flag present. | P0 | S | DB-001 |
| DB-006 | Database & Core Schema | Cart schema | As a developer, I need cart persistence so that customers can add products and update quantities before order placement.[file:11] | Cart and cart_item tables created; product reference stored; number of boxes required stored; ownership linked to customer. | P0 | M | DB-003, DB-005 |
| DB-007 | Database & Core Schema | Order schema | As a developer, I need a unified order model so that fixed product and custom orders can be tracked through the lifecycle.[file:11] | Orders table created; supports order type; status supports Draft, Placed, Pending for Approval, Approved, Processing, Dispatched, Cancelled, Delivered.[file:11] | P0 | L | DB-003, DB-005 |
| DB-008 | Database & Core Schema | Order item and custom specification schema | As a developer, I need order line data so that both cart-based and custom orders are stored fully.[file:11] | Order item table created for fixed products; custom order detail structure created for custom specs and notes.[file:11] | P0 | L | DB-007 |
| DB-009 | Database & Core Schema | Row-level security policies | As a platform owner, I need database access rules so that customers see only their own data while internal users access internal modules safely. | RLS policies created for customers, carts, orders, profiles, and internal-only data; customer cannot see stock. | P0 | L | DB-001, DB-004, DB-006, DB-007 |
| DB-010 | Database & Core Schema | Audit columns and soft-state support | As a developer, I need timestamps and status fields so that record changes and enable/disable states are traceable. | Created/updated timestamps added; optional created_by/updated_by added; enabled flags and status enums included where needed. | P1 | M | DB-001 to DB-008 |

## Epic: Admin Dashboard

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| AD-001 | Admin Dashboard | Admin dashboard UI | As an Admin or Salesperson, I need an overview screen so that I can quickly assess operational workload. | Dashboard route exists; cards/widgets show counts for pending customers, orders by status, product count, customer count. | P1 | M | AUTH-005, API-010 |
| AD-002 | Admin Dashboard | Dashboard metrics API | As an Admin or Salesperson, I need aggregated metrics so that the dashboard can display operational summaries. | Backend endpoint/query returns counts for customer approvals, order statuses, customers, products, stock indicators. | P1 | M | DB-003, DB-004, DB-005, DB-007 |

## Epic: Internal Users Management

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| USR-001 | Internal Users Management | Users list UI | As an Admin, I need to view internal users so that I can manage Admin and Salesperson accounts.[file:11] | Users list page shows Admin and Salesperson records; search/filter available; status visible. | P0 | M | DB-001, API-001 |
| USR-002 | Internal Users Management | Create internal user form | As an Admin, I need to add internal users so that new Admin or Salesperson accounts can access the system.[file:11] | Form supports Admin/Salesperson type; validation works; successful create produces active login-capable account.[file:11] | P0 | M | USR-001 |
| USR-003 | Internal Users Management | Edit internal user form | As an Admin, I need to edit internal user details so that account information stays current.[file:11] | Existing user data loads; edits save correctly; restricted fields handled safely. | P0 | M | USR-001 |
| USR-004 | Internal Users Management | Enable/disable internal user action | As an Admin, I need to disable or re-enable internal users so that access can be controlled.[file:11] | Toggle/status action works; disabled user cannot log in. | P0 | S | USR-001, AUTH-009 |
| USR-005 | Internal Users Management | Internal user management API | As a frontend app, I need CRUD endpoints for internal users so that user screens can operate. | GET, POST, PATCH, status update operations implemented with Admin-only access. | P0 | M | DB-001, AUTH-009 |
| USR-006 | Internal Users Management | Internal user creation auth sync | As a platform owner, I need internal user creation to create auth accounts and profile records together so that accounts are immediately usable.[file:11] | Auth user and profile row created atomically; failure rollback handled; generated user can log in immediately.[file:11] | P0 | M | AUTH-001, DB-001 |

## Epic: Masters Management

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| MST-001 | Masters Management | Masters landing/navigation | As an internal user, I need organized access to master data so that I can manage reusable values efficiently.[file:11] | Masters section shows Paper Type, Paper Color, Core Size, Label Sizes, Winding Type modules. | P1 | S | PF-003 |
| MST-002 | Masters Management | Paper Type CRUD | As an internal user, I need to add, edit, and delete paper types so that products can reference valid materials.[file:11] | List/create/edit/delete work; duplicate validation present. | P0 | M | DB-002 |
| MST-003 | Masters Management | Paper Color CRUD | As an internal user, I need to add, edit, and delete paper colors so that shared master data is maintained.[file:11] | List/create/edit/delete work; duplicate validation present. | P1 | M | DB-002 |
| MST-004 | Masters Management | Core Size CRUD | As an internal user, I need to add, edit, and delete core sizes so that products and custom orders use valid references.[file:11] | List/create/edit/delete work; duplicate validation present. | P0 | M | DB-002 |
| MST-005 | Masters Management | Label Size CRUD | As an internal user, I need to add, edit, and delete label sizes so that products and custom orders use valid references.[file:11] | List/create/edit/delete work; duplicate validation present. | P0 | M | DB-002 |
| MST-006 | Masters Management | Winding Type management | As an internal user, I need winding types available as `In` and `Out` so that product and custom order forms are consistent.[file:11] | Winding types available in forms; if persisted, management/list exists; if fixed, values are seeded and non-editable. | P0 | S | DB-002 |
| MST-007 | Masters Management | Masters API layer | As a frontend app, I need master data APIs so that admin forms and customer/custom order forms can consume shared values. | CRUD endpoints implemented where applicable; read endpoints exposed to authorized consumers. | P0 | M | DB-002 |
| MST-008 | Masters Management | Seed default master data | As a deployment owner, I need baseline master data seeded so that the system is usable after setup. | Migration/seed scripts create winding types and optional starter master values. | P1 | S | DB-002 |

## Epic: Products Management

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| PRD-001 | Products Management | Admin products list UI | As an internal user, I need to view all products so that I can manage the catalog.[file:11] | Product list screen shows required product fields; search/filter/sort available. | P0 | M | DB-003, API-002 |
| PRD-002 | Products Management | Add product form | As an internal user, I need to create products so that customers can order fixed products.[file:11] | Form captures material, label size, UPS, core size, winding type, rolls per box, labels per roll; validation works.[file:11] | P0 | M | PRD-001, MST-007 |
| PRD-003 | Products Management | Edit product form | As an internal user, I need to edit products so that catalog information remains accurate.[file:11] | Existing product data loads; updates persist; list reflects changes. | P0 | M | PRD-001 |
| PRD-004 | Products Management | Delete product action | As an internal user, I need to delete products so that obsolete catalog items can be removed.[file:11] | Delete confirmation shown; delete succeeds only when business rules permit; list updates correctly. | P1 | S | PRD-001 |
| PRD-005 | Products Management | Products API | As a frontend app, I need product CRUD endpoints so that product management screens can function. | GET/POST/PATCH/DELETE implemented; internal auth enforced. | P0 | M | DB-003, AUTH-009 |
| PRD-006 | Products Management | Product validation rules | As a platform owner, I need product inputs validated so that incomplete or invalid product definitions are rejected. | Required fields enforced; numeric fields validated; master references verified. | P0 | S | PRD-005 |

## Epic: Stock Management

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| STK-001 | Stock Management | Stock list UI | As an Admin or Salesperson, I need to view stock availability so that internal inventory can be referenced during operations.[file:11] | Stock list displays roll count and derived box quantity; customer access blocked.[file:11] | P0 | M | DB-004, API-003 |
| STK-002 | Stock Management | Stock update action | As an Admin or Salesperson, I need to update stock quantities so that inventory records remain accurate.[file:11] | Quantity update form/action works; only roll count stored; updates visible immediately.[file:11] | P0 | S | STK-001 |
| STK-003 | Stock Management | Derived box quantity logic | As an internal user, I need available box quantity derived from rolls per box so that stock can be interpreted meaningfully.[file:11] | Derived quantity is calculated correctly from stock rolls and product rolls-per-box; display is read-only. | P0 | S | DB-003, DB-004 |
| STK-004 | Stock Management | Stock API | As a frontend app, I need stock read/update endpoints so that stock screens can operate. | GET stock list and PATCH update endpoints implemented; internal auth enforced; customer access denied. | P0 | M | DB-004, AUTH-009 |
| STK-005 | Stock Management | Stock visibility enforcement | As a platform owner, I need stock hidden from customers so that internal-only inventory remains private.[file:11] | Customer product and cart APIs do not expose stock values; UI has no stock fields in customer panel.[file:11] | P0 | S | STK-004, API-007 |

## Epic: Customer Account Management

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| CUS-001 | Customer Account Management | Customers list UI | As an Admin or Salesperson, I need to view all customers so that I can manage account approvals and status.[file:11] | Customer list displays customer details and status; filtering by Request/Approved supported. | P0 | M | DB-005, API-004 |
| CUS-002 | Customer Account Management | Pending customer approval queue | As an Admin or Salesperson, I need to review registration requests so that I can approve customer access.[file:11] | Queue/filter shows request-status customers; approve action accessible from row or detail view. | P0 | M | CUS-001 |
| CUS-003 | Customer Account Management | Customer approval action | As an Admin or Salesperson, I need to approve a customer registration so that the customer can log in.[file:11] | Approval updates status from Request to Approved; approved user can log in afterward.[file:11] | P0 | S | CUS-002 |
| CUS-004 | Customer Account Management | Add customer manually UI | As an Admin or Salesperson, I need to create customers directly so that company users can onboard customers without self-registration.[file:11] | Form supports mandatory fields; create action results in approved, login-capable customer.[file:11] | P0 | M | DB-005 |
| CUS-005 | Customer Account Management | Enable/disable customer login | As an Admin or Salesperson, I need to disable or enable customer access so that account access can be controlled.[file:11] | Toggle/status action works; disabled customer cannot log in. | P0 | S | CUS-001, AUTH-009 |
| CUS-006 | Customer Account Management | Customer detail view | As an internal user, I need a customer detail page so that I can inspect profile data and account state before acting. | Detail screen shows customer fields, status, and relevant metadata. | P1 | M | CUS-001 |
| CUS-007 | Customer Account Management | Customer management API | As a frontend app, I need customer management endpoints so that list, approval, create, and toggle screens can function. | GET list/detail, POST create, PATCH approve/status operations implemented with internal auth. | P0 | M | DB-005, AUTH-009 |
| CUS-008 | Customer Account Management | Admin-created customer auth sync | As a platform owner, I need admin-created customers to have auth accounts immediately so that they can log in without approval delay.[file:11] | Auth account and profile row created with `Approved` status; user can log in immediately.[file:11] | P0 | M | AUTH-001, DB-005 |

## Epic: Customer Profile

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| CPF-001 | Customer Profile | Customer profile view UI | As a Customer, I need to view my profile so that I can confirm my registered business details.[file:11] | Profile screen shows mobile, name, company name, GST, email; no edit actions shown.[file:11] | P0 | S | DB-005, API-007 |
| CPF-002 | Customer Profile | Customer profile API | As a frontend app, I need a self-profile endpoint so that the customer panel can load account data. | GET self-profile endpoint implemented; returns only current customer record. | P0 | S | DB-005, DB-009 |
| CPF-003 | Customer Profile | Profile access restrictions | As a platform owner, I need customers limited to their own profile view so that account data remains private.[file:11] | Customer cannot access other profiles; edit operations unavailable in v1.[file:11] | P0 | S | CPF-002, AUTH-009 |

## Epic: Customer Product Browsing

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| CPD-001 | Customer Product Browsing | Customer product listing UI | As a Customer, I need to browse available products so that I can choose items to order.[file:11] | Product listing screen shows product fields intended for customer view; stock not shown.[file:11] | P0 | M | PRD-005, STK-005 |
| CPD-002 | Customer Product Browsing | Customer product detail UI | As a Customer, I need to view product details so that I can understand specifications before ordering.[file:11] | Product detail screen displays material, label size, UPS, core size, winding type, rolls per box, labels per roll.[file:11] | P0 | S | CPD-001 |
| CPD-003 | Customer Product Browsing | Customer product APIs | As a frontend app, I need customer-safe product read endpoints so that customers can browse the catalog. | List and detail endpoints return allowed product fields only; stock excluded. | P0 | M | DB-003, STK-005 |
| CPD-004 | Customer Product Browsing | Product search and filters | As a Customer, I need search/filter tools so that I can find relevant products faster. | Search/filter UI exists for key product attributes; list updates correctly. | P1 | M | CPD-001 |

## Epic: Cart & Fixed Product Orders

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| CART-001 | Cart & Fixed Product Orders | Add product to cart action | As a Customer, I need to add a product to cart so that I can prepare a fixed product order.[file:11] | Add-to-cart action available from product list/detail; item stored in customer cart.[file:11] | P0 | M | DB-006, CPD-003 |
| CART-002 | Cart & Fixed Product Orders | Cart view UI | As a Customer, I need to see cart contents so that I can review products before ordering.[file:11] | Cart page lists items, selected product info, number of boxes required, remove/update actions.[file:11] | P0 | M | CART-001 |
| CART-003 | Cart & Fixed Product Orders | Update cart quantity | As a Customer, I need to change the number of boxes required so that my order matches my requirement.[file:11] | Quantity update persists; validation prevents invalid values; stock does not block quantity.[file:11] | P0 | S | CART-002 |
| CART-004 | Cart & Fixed Product Orders | Remove cart item | As a Customer, I need to remove products from my cart so that I can adjust my order before placement.[file:11] | Remove action deletes item from cart and updates summary. | P0 | S | CART-002 |
| CART-005 | Cart & Fixed Product Orders | Place fixed product order | As a Customer, I need to place my cart as an order so that internal staff can process it.[file:11] | Cart converts to order; initial status set to Placed; order becomes visible in customer and admin orders views.[file:11] | P0 | L | CART-002, DB-007, DB-008 |
| CART-006 | Cart & Fixed Product Orders | Cart and checkout API | As a frontend app, I need cart CRUD and checkout operations so that fixed product ordering works end to end. | Add/view/update/remove cart operations implemented; checkout creates order atomically. | P0 | L | DB-006, DB-007, DB-008 |
| CART-007 | Cart & Fixed Product Orders | Stock-independent ordering enforcement | As a platform owner, I need customers to order any quantity regardless of stock so that stock remains internal reference only.[file:11] | Order placement does not block on stock checks; no customer-facing stock validation error occurs.[file:11] | P0 | S | CART-005, STK-005 |
| CART-008 | Cart & Fixed Product Orders | Post-order cart clearing | As a Customer, I need the cart cleared after successful order placement so that duplicate submissions are avoided. | Successful checkout empties cart; failed checkout preserves cart. | P1 | S | CART-005 |

## Epic: Custom Orders

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| CORD-001 | Custom Orders | Custom order form UI | As a Customer, I need a custom order form so that I can request labels not represented by fixed products.[file:11] | Form includes material, label size, core size, winding type, labels per roll, rolls per box, boxes required, additional notes.[file:11] | P0 | M | MST-007 |
| CORD-002 | Custom Orders | Custom order validation | As a platform owner, I need custom order inputs validated so that incomplete requests are rejected cleanly. | Required fields enforced; numeric values validated; notes optional/validated as needed. | P0 | S | CORD-001 |
| CORD-003 | Custom Orders | Submit custom order backend | As a Customer, I need custom order submission to create an order record so that internal staff can process it.[file:11] | Submission creates custom order with initial Placed status and visible status history.[file:11] | P0 | M | DB-007, DB-008 |
| CORD-004 | Custom Orders | Custom order confirmation UI | As a Customer, I need confirmation after submitting a custom request so that I know it was received. | Confirmation state/page shown; created order reference visible. | P1 | S | CORD-003 |
| CORD-005 | Custom Orders | Custom order API | As a frontend app, I need a custom order create endpoint so that the form can submit data reliably. | Create endpoint implemented; customer ownership enforced; valid payload persists correctly. | P0 | M | DB-007, DB-008, DB-009 |

## Epic: Orders Management

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| ORD-001 | Orders Management | Admin orders list UI | As an Admin or Salesperson, I need to view all orders so that I can process both fixed and custom requests.[file:11] | Orders list shows order type, customer, current status, and timestamps; filters available. | P0 | M | DB-007, API-005 |
| ORD-002 | Orders Management | Admin order detail UI | As an Admin or Salesperson, I need order details so that I can review products or custom specifications before action.[file:11] | Order detail shows header, customer, type, items or custom specs, notes, and status history.[file:11] | P0 | M | ORD-001 |
| ORD-003 | Orders Management | Order approval action | As an Admin or Salesperson, I need to approve orders so that the workflow can move forward.[file:11] | Approve action available from allowed statuses; resulting state transition recorded. | P0 | S | ORD-002 |
| ORD-004 | Orders Management | Order status update action | As an Admin or Salesperson, I need to update order status so that the full order lifecycle is tracked.[file:11] | Status updates support required statuses; invalid transitions are blocked; history preserved.[file:11] | P0 | M | ORD-002 |
| ORD-005 | Orders Management | Order status history persistence | As a platform owner, I need every order status change recorded so that lifecycle tracking is complete.[file:11] | History table/log created; customer and admin detail views show chronological status history.[file:11] | P0 | M | DB-007 |
| ORD-006 | Orders Management | Orders API | As a frontend app, I need order list/detail/approve/status endpoints so that internal processing screens can function. | GET list/detail, PATCH approve, PATCH status operations implemented with internal auth. | P0 | L | DB-007, DB-008, ORD-005 |
| ORD-007 | Orders Management | Order type handling | As a platform owner, I need fixed and custom orders represented clearly so that internal users can process each correctly.[file:11] | Order list and detail differentiate order types; custom fields shown only when relevant. | P0 | S | ORD-001, ORD-002 |
| ORD-008 | Orders Management | Allowed lifecycle transition rules | As a platform owner, I need controlled status changes so that order processing stays consistent. | Transition rules documented and enforced in backend; UI shows only valid next actions. | P0 | M | ORD-004 |

## Epic: Customer Orders

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| CORDV-001 | Customer Orders | Customer orders list UI | As a Customer, I need to view my orders so that I can track what I have placed.[file:11] | Orders list displays customer-owned orders only; current status visible.[file:11] | P0 | M | DB-007, API-007 |
| CORDV-002 | Customer Orders | Customer order detail UI | As a Customer, I need order details so that I can inspect the submitted information.[file:11] | Detail screen shows order summary, item/custom specs, and current status. | P0 | M | CORDV-001 |
| CORDV-003 | Customer Orders | Customer order status history UI | As a Customer, I need status history visibility so that I can understand order progress over time.[file:11] | Status history timeline/list is shown in order detail; statuses match recorded changes.[file:11] | P0 | S | ORD-005, CORDV-002 |
| CORDV-004 | Customer Orders | Customer orders API | As a frontend app, I need self-order list/detail endpoints so that customer order tracking works. | GET self orders and GET self order detail implemented; ownership enforced by RLS/backend checks. | P0 | M | DB-007, DB-008, DB-009 |

## Epic: Reports

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| REP-001 | Reports | Reports landing/navigation | As an internal user, I need a reports area so that I can access operational reports by type.[file:11] | Reports section links to Order Reports, Product Reports, Customer Reports.[file:11] | P1 | S | PF-003 |
| REP-002 | Reports | Order report UI | As an Admin or Salesperson, I need order reports so that I can analyze order activity.[file:11] | Report page displays order dataset with filters and export action. | P1 | M | API-006 |
| REP-003 | Reports | Product report UI | As an Admin or Salesperson, I need product reports so that I can analyze product catalog/order usage.[file:11] | Product report page loads data with filters and export action. | P1 | M | API-006 |
| REP-004 | Reports | Customer report UI | As an Admin or Salesperson, I need customer reports so that I can analyze customer activity and approvals.[file:11] | Customer report page loads data with filters and export action. | P1 | M | API-006 |
| REP-005 | Reports | Reports query backend | As a frontend app, I need report endpoints so that reporting screens can load filtered data. | Report query endpoints implemented for orders, products, customers with role restrictions. | P1 | M | DB-003, DB-005, DB-007 |
| REP-006 | Reports | CSV export support | As an internal user, I need report export so that data can be downloaded for analysis. | CSV export works for report datasets; export respects active filters and role permissions. | P1 | M | REP-005 |
| REP-007 | Reports | Report filters framework | As an internal user, I need filters on reports so that I can narrow datasets by context. | Each report supports relevant filter controls; empty states and reset filters supported. | P1 | M | REP-002, REP-003, REP-004 |

## Epic: Shared API Layer

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| API-001 | Shared API Layer | Internal users service endpoints | As a frontend app, I need user service endpoints so that internal user management screens function. | Endpoints documented and implemented for list/create/edit/status toggle. | P0 | M | USR-005 |
| API-002 | Shared API Layer | Products service endpoints | As a frontend app, I need product service endpoints so that admin and customer product screens function. | Internal CRUD and customer-safe read endpoints implemented. | P0 | M | PRD-005, CPD-003 |
| API-003 | Shared API Layer | Stock service endpoints | As a frontend app, I need stock endpoints so that internal stock views and updates work. | Read/update stock endpoints implemented with internal auth. | P0 | S | STK-004 |
| API-004 | Shared API Layer | Customers service endpoints | As a frontend app, I need customer management endpoints so that internal customer operations function. | List/detail/create/approve/status endpoints implemented. | P0 | M | CUS-007 |
| API-005 | Shared API Layer | Orders service endpoints | As a frontend app, I need order endpoints so that internal and customer order screens function. | Internal list/detail/approve/status and customer self list/detail endpoints implemented. | P0 | L | ORD-006, CORDV-004 |
| API-006 | Shared API Layer | Reports service endpoints | As a frontend app, I need report endpoints and export routes so that reporting UI functions. | Data endpoints and CSV export route implemented. | P1 | M | REP-005, REP-006 |
| API-007 | Shared API Layer | Customer panel aggregated service contract | As a frontend app, I need stable customer panel contracts so that profile, products, cart, custom orders, and self-orders can be integrated reliably. | API contracts documented; response shapes normalized; auth behavior consistent across customer endpoints. | P0 | M | CPF-002, CPD-003, CART-006, CORD-005, CORDV-004 |
| API-008 | Shared API Layer | Validation and error schema standard | As a frontend app, I need predictable validation and error responses so that the UI can display errors consistently. | Standard response structure defined; field errors and generic errors returned consistently. | P1 | S | API-001 to API-007 |
| API-009 | Shared API Layer | Authorization checks in service layer | As a platform owner, I need service-level authorization so that business rules are enforced beyond UI controls. | Service methods validate role and ownership; invalid access returns correct status/errors. | P0 | M | AUTH-009, DB-009 |
| API-010 | Shared API Layer | Dashboard summary endpoint | As an admin frontend, I need aggregated operational counts so that dashboard widgets can load quickly. | Metrics endpoint returns pending customers, orders by status, totals, and key counts. | P1 | M | AD-002 |

## Epic: UI States, Validation & UX Quality

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| UX-001 | UI States, Validation & UX Quality | Form validation framework | As a user, I need clear field validation so that I can correct mistakes before submission. | Shared client/server validation rules implemented; required and invalid fields show messages. | P0 | M | PF-001 |
| UX-002 | UI States, Validation & UX Quality | Loading states across major screens | As a user, I need loading feedback so that I know data is being fetched or saved. | Skeletons/spinners present for login, registration, lists, forms, orders, reports, cart actions. | P1 | M | PF-005 |
| UX-003 | UI States, Validation & UX Quality | Empty states across modules | As a user, I need useful empty states so that blank screens still explain what to do next. | Empty states implemented for users, customers, products, cart, orders, reports, approvals. | P1 | M | PF-005 |
| UX-004 | UI States, Validation & UX Quality | Error handling across modules | As a user, I need understandable error states so that failures do not leave me confused. | Inline and page-level errors implemented; retry available where relevant; no silent failures. | P0 | M | PF-005, API-008 |
| UX-005 | UI States, Validation & UX Quality | Status badge and timeline components | As a user, I need clear status indicators so that approval and order progress are easy to understand.[file:11] | Reusable badges and timeline/list components support all account and order statuses.[file:11] | P1 | S | ORD-005 |
| UX-006 | UI States, Validation & UX Quality | Confirmation dialogs for destructive/sensitive actions | As a user, I need confirmations before delete, disable, approve, or status changes so that accidental actions are reduced. | Confirmation modal shown for delete/disable/approve/status updates where appropriate. | P1 | S | PF-006 |

## Epic: Security, Audit & Compliance

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| SEC-001 | Security, Audit & Compliance | Secure secret management setup | As a platform owner, I need secrets stored securely so that credentials are not exposed in code or client bundles. | Secrets loaded from environment/config; service keys server-side only; documentation provided. | P0 | S | PF-002 |
| SEC-002 | Security, Audit & Compliance | API/auth rate limiting | As a platform owner, I need basic abuse protection so that login and registration endpoints are harder to attack. | Rate limits configured for login, registration, password reset, and export endpoints. | P1 | M | AUTH-001 |
| SEC-003 | Security, Audit & Compliance | Audit logging for critical actions | As a platform owner, I need logs for approvals, status changes, user changes, and stock updates so that important actions are traceable. | Critical events logged with actor, target, action, timestamp, before/after where relevant. | P1 | M | DB-010 |
| SEC-004 | Security, Audit & Compliance | Access denial and session handling hardening | As a platform owner, I need disabled or unauthorized users blocked consistently so that access rules remain effective. | Disabled users cannot continue using protected routes; expired sessions redirect to login; denial responses handled consistently. | P0 | M | AUTH-009 |
| SEC-005 | Security, Audit & Compliance | HTTPS and security headers configuration | As a platform owner, I need transport and browser security controls so that the web app is safer in production. | HTTPS enforced in deployment; baseline security headers configured. | P1 | S | DEVOPS-003 |

## Epic: DevOps & Infrastructure

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| DEVOPS-001 | DevOps & Infrastructure | CI pipeline setup | As a developer, I need automated checks so that code quality is enforced before deployment. | CI runs lint, typecheck, tests, and build on pull request. | P0 | M | PF-001 |
| DEVOPS-002 | DevOps & Infrastructure | Deployment pipeline | As a platform owner, I need a deployment flow so that the app can be released to staging and production reliably. | Deployment target configured; env vars wired; build and release documented. | P0 | M | DEVOPS-001, PF-002 |
| DEVOPS-003 | DevOps & Infrastructure | Hosting and domain setup | As a platform owner, I need production hosting so that internal users and customers can access the platform. | Hosting platform configured; custom domain/subdomain ready; HTTPS enabled. | P0 | M | DEVOPS-002 |
| DEVOPS-004 | DevOps & Infrastructure | Database migration workflow | As a developer, I need repeatable migrations so that schema changes are versioned and deployable. | Migration commands/process documented; migrations runnable in CI/CD; rollback guidance exists. | P0 | S | DB-001 to DB-010 |
| DEVOPS-005 | DevOps & Infrastructure | Seed and bootstrap scripts | As a deployment owner, I need initial data setup so that environments can be initialized consistently. | Seed scripts for required master data and optional test accounts created. | P1 | S | MST-008 |
| DEVOPS-006 | DevOps & Infrastructure | Monitoring and basic alerting | As a platform owner, I need visibility into failures so that operational issues can be detected early. | Error monitoring added; key alerts configured for auth failures, app crashes, and endpoint errors. | P1 | M | DEVOPS-003 |
| DEVOPS-007 | DevOps & Infrastructure | Backup and restore readiness | As a platform owner, I need database recovery readiness so that data can be restored if incidents occur. | Backup strategy documented; restore procedure documented/tested at least once. | P1 | M | DEVOPS-003 |

## Epic: Testing & QA

| Ticket ID | Epic | Feature Title | User Story | Acceptance Criteria | Priority | Estimated Effort | Dependencies |
|---|---|---|---|---|---|---|---|
| QA-001 | Testing & QA | Unit tests for validation and business rules | As a developer, I need tests for core rules so that regressions are caught early. | Tests cover required fields, statuses, order transitions, stock visibility rules, and role checks. | P1 | M | UX-001, ORD-008 |
| QA-002 | Testing & QA | Integration tests for auth and approvals | As a platform owner, I need auth and approval flows tested so that onboarding works reliably.[file:11] | Tests cover registration, pending approval, approval, and post-approval login.[file:11] | P0 | M | AUTH-004, CUS-003 |
| QA-003 | Testing & QA | Integration tests for fixed product orders | As a platform owner, I need cart-to-order workflows tested so that customers can place orders reliably.[file:11] | Tests cover browse, add to cart, quantity update, order placement, and internal visibility.[file:11] | P0 | M | CART-005 |
| QA-004 | Testing & QA | Integration tests for custom orders | As a platform owner, I need custom order workflows tested so that custom requests are captured correctly.[file:11] | Tests cover form validation, submission, order creation, and customer order visibility.[file:11] | P0 | M | CORD-003 |
| QA-005 | Testing & QA | Integration tests for admin order processing | As a platform owner, I need order approval and status update flows tested so that lifecycle tracking is reliable.[file:11] | Tests cover approval, status transitions, history recording, and customer-visible updates.[file:11] | P0 | M | ORD-004, ORD-005 |
| QA-006 | Testing & QA | Cross-role access testing | As a platform owner, I need role-based access verified so that customer/internal boundaries hold. | Test cases confirm customer cannot access admin routes or stock data; internal roles can access allowed modules. | P0 | M | AUTH-009, DB-009 |
| QA-007 | Testing & QA | UAT checklist and release readiness | As a delivery team, I need a release checklist so that production launch is controlled and complete. | UAT checklist created for all modules; sign-off criteria documented; defects triaged before release. | P1 | S | All P0 delivery tickets |

## Delivery notes
- P0 tickets represent the minimum functional release needed to support customer registration, internal onboarding, product browsing, cart ordering, custom orders, stock visibility for internal users, customer approvals, order lifecycle management, and core deployment readiness.[file:11]
- P1 tickets materially improve usability, operations, reporting, observability, and resilience, and should be planned immediately after the core release.[file:11]
- P2 tickets are not included because the uploaded PDF is focused on core business functionality and does not define lower-priority stretch modules beyond the listed workflows.[file:11]
