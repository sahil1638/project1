# Frontend Specification Document — Label B2B Platform

## Overview
This document defines the frontend architecture and UI behavior for the Label B2B Platform. The source requirements describe a two-panel system with a shared authentication flow, an Admin Panel for internal operations, and a Customer Panel for self-service ordering of label products, including both fixed product orders and custom order requests.[file:11]

Where the PDF explicitly defines behavior, this document treats those items as confirmed product requirements.[file:11] Where the source does not prescribe implementation details, this document applies recommended frontend defaults that fit the previously established system direction of Next.js App Router, server components, and Supabase-backed authentication and data access, and those items are labeled as **Recommended default**.

## 1. Tech Stack
The product requirements support a web application with two role-based panels, shared authentication, approval-dependent access, order workflows, stock visibility restrictions, and internal management screens.[file:11] That makes a server-first React application with strong routing, authenticated layouts, and reusable form/table components the best frontend fit.

### Confirmed product-aligned frontend stack
- Framework: **Next.js 14+ App Router with React**. **Recommended default**.
- Rendering model: **Server Components by default**, with Client Components only for interactive islands such as forms, tables, search/filter controls, cart, dialogs, and status actions. **Recommended default**.
- Language: **TypeScript** for stronger type safety across roles, statuses, product schemas, and API contracts. **Recommended default**.
- Authentication client: **Supabase Auth helpers** integrated with Next.js layouts and route protection. **Recommended default**.

### Styling approach
- UI library: **shadcn/ui** on top of Radix primitives for forms, dialogs, popovers, tabs, tables, sheets, toasts, and accessible interactions. **Recommended default**.
- Styling: **Tailwind CSS** with design tokens exposed through CSS variables. **Recommended default**.
- Form handling: **React Hook Form + Zod** for schema-driven validation and predictable error messaging. **Recommended default**.
- Tables and dense data views: **TanStack Table** for internal admin listings such as Users, Products, Customers, Orders, and Reports. **Recommended default**.

### State management approach
- Server state: **TanStack Query** for client-side query caching where interactive refetching is required. **Recommended default**.
- App/session state: role, auth user, active panel context, and transient UI state managed with **React Context** plus local component state. **Recommended default**.
- Cart state: customer cart stored in backend or session-backed data source, with a lightweight client store such as **Zustand** only if local optimistic behavior is needed. **Recommended default**.
- URL state: filters, pagination, sort, and tab state encoded in URL search params for shareable admin views. **Recommended default**.

### Frontend architecture pattern
- Route groups split by role areas, for example `(public)`, `(admin)`, and `(customer)`. **Recommended default**.
- Shared app shell with role-based side navigation and protected layouts after login. **Recommended default**.
- Feature folders organized by domain: auth, users, masters, products, stock, customers, orders, reports, profile, cart. **Recommended default**.

## 2. Page & Screen Inventory
The PDF defines a shared authentication system and lists all functional modules in both Admin and Customer panels.[file:11] The frontend should convert each functional area into a specific screen inventory so engineering, design, and QA can map every requirement to a route or modal-driven view.

### Public / shared authentication screens
| Screen | Purpose |
|---|---|
| Login | Shared login for Admin, Salesperson, and Customer, with post-login redirect based on user type.[file:11] |
| Customer Registration | Self-service sign-up form for customers with mobile number, name, company name, GST number, email address, and password.[file:11] |
| Registration Pending Approval | Inform customer that account exists but remains in `Request` status until admin approval.[file:11] |
| Forgot Password | Password reset initiation flow. **Recommended default**. |
| Reset Password | Secure password reset completion screen. **Recommended default**. |
| Unauthorized / Access Denied | Display when role or account status does not allow access. **Recommended default**. |

### Admin Panel screens
| Screen | Purpose |
|---|---|
| Admin Dashboard | Operational landing page with summary cards for customers awaiting approval, orders by status, low stock indicators, and recent activity. **Recommended default** based on listed modules.[file:11] |
| Users List | View all internal users: Admin and Salesperson.[file:11] |
| Add User | Create internal user account.[file:11] |
| Edit User | Edit internal user details.[file:11] |
| Users Status Toggle | Enable or disable internal users.[file:11] |
| Masters Overview | Entry point to all master data sets. **Recommended default** based on masters module.[file:11] |
| Paper Type List / Form | Manage paper type records.[file:11] |
| Paper Color List / Form | Manage paper color records.[file:11] |
| Core Size List / Form | Manage core size records.[file:11] |
| Label Size List / Form | Manage label size records.[file:11] |
| Winding Type Management | Manage or select winding type values `In` and `Out`.[file:11] |
| Products List | Browse and filter internal product catalog.[file:11] |
| Add Product | Create product using material, label size, UPS, core size, winding type, rolls per box, labels per roll.[file:11] |
| Edit Product | Edit product details.[file:11] |
| Delete Product Confirmation | Confirm destructive product deletion. **Recommended default** tied to delete action.[file:11] |
| Stock List | View stock quantities and derived box quantities.[file:11] |
| Stock Update | Update roll count for a product.[file:11] |
| Customers List | View all customer accounts.[file:11] |
| Customer Approval Queue | View `Request` status customers awaiting approval.[file:11] |
| Add Customer | Internal creation of approved customer accounts.[file:11] |
| Customer Detail | View customer profile and account status. **Recommended default**. |
| Customer Status Toggle | Enable or disable customer login.[file:11] |
| Orders List | Unified list for fixed product orders and custom orders.[file:11] |
| Order Detail | Full order detail screen with metadata, items/custom specs, status history, and approval controls.[file:11] |
| Order Approval Action | Confirm approval and move order workflow. **Recommended default** based on approve action.[file:11] |
| Order Status Update Action | Change order status across allowed values.[file:11] |
| Order Report | Filtered reporting screen for orders.[file:11] |
| Product Report | Filtered reporting screen for products.[file:11] |
| Customer Report | Filtered reporting screen for customers.[file:11] |

### Customer Panel screens
| Screen | Purpose |
|---|---|
| Customer Dashboard | Optional landing screen with quick access to products, cart, open orders, and recent order statuses. **Recommended default**. |
| Profile View | Read-only profile view showing mobile number, name, company name, GST number, and email address.[file:11] |
| Product Listing | Browse customer-visible product catalog.[file:11] |
| Product Detail | View product details and add to cart.[file:11] |
| Cart | Review selected products, update quantities, remove products, and place order.[file:11] |
| Place Order Confirmation | Final confirmation step for cart checkout. **Recommended default**. |
| Custom Order Form | Submit custom label requirements with all required fields and notes.[file:11] |
| Custom Order Submitted | Confirmation screen after successful custom order creation. **Recommended default**. |
| Orders List | View customer’s own orders.[file:11] |
| Order Detail | View customer order details and status history.[file:11] |

## 3. Component Library
The application has repeated CRUD screens, approval flows, list/detail pages, and status-driven workflows across both panels.[file:11] A reusable component library is necessary to keep behavior consistent and reduce implementation effort.

### Layout components
- AppShell with header, sidebar, content area. **Recommended default**.
- Role-aware SidebarNav with grouped module links. **Recommended default**.
- TopBar with page title, breadcrumbs, user menu, and logout action. **Recommended default**.
- ProtectedRouteBoundary and ApprovalBoundary components. **Recommended default**.

### Form components
- TextInput, EmailInput, PasswordInput, PhoneInput. **Recommended default**, aligned to registration and customer/user forms.[file:11]
- Select / Combobox for Material, Label Size, Core Size, Winding Type, status fields. **Recommended default**.
- NumericInput for UPS, rolls per box, labels per roll, stock roll count, number of boxes required.[file:11]
- TextArea for Additional Notes in custom orders.[file:11]
- FormSection, FieldRow, ValidationMessage, RequiredFieldIndicator. **Recommended default**.
- ApprovalActionForm and StatusTransitionForm. **Recommended default**.

### Data display components
- DataTable with sort, filter, pagination, row selection, column visibility. **Recommended default**.
- StatusBadge for account status and order status values such as Request, Approved, Placed, Processing, Dispatched, Delivered, Cancelled.[file:11]
- DetailCard for profile/customer/order/product summaries. **Recommended default**.
- KPI cards for admin dashboard metrics. **Recommended default**.
- EmptyState, NoResultsState, and FilterSummary. **Recommended default**.

### Interaction components
- Modal / Dialog for confirmations and small edit workflows. **Recommended default**.
- Drawer / Sheet for mobile filters and quick detail panels. **Recommended default**.
- Toast for transient success feedback; critical failures should remain inline. **Recommended default**.
- Tabs for splitting fixed vs custom orders in admin order views. **Recommended default**.
- Stepper or progress timeline for order status history. **Recommended default** based on status workflow.[file:11]
- Pagination controls and CSV export trigger. **Recommended default** based on reports module.[file:11]

### Domain-specific reusable components
- ProductCard for customer product listing. **Recommended default**.
- ProductSpecificationList for material/size/UPS/core/winding/box-roll values.[file:11]
- CartLineItem with quantity control and remove action.[file:11]
- StockInfoCard for internal-only stock roll count and derived box quantity.[file:11]
- CustomerApprovalCard for pending registrations. **Recommended default** based on approval flow.[file:11]
- OrderStatusTimeline and OrderStatusSelector.[file:11]
- ReportFilterBar for report-specific filters. **Recommended default**.

## 4. User Flows
The PDF defines the core business paths for login, customer registration approval, fixed product ordering, custom order submission, and order lifecycle transitions.[file:11] The frontend should implement those as explicit, testable navigation flows.

### Shared authentication flow
1. User opens Login screen.[file:11]
2. User submits email/mobile identifier and password. **Recommended default** using email as primary sign-in key.[file:11]
3. System validates credentials.
4. If account is disabled or customer status is `Request`, show blocking state with guidance.[file:11]
5. If login succeeds, redirect by role to Admin Dashboard or Customer Dashboard/Product Listing.[file:11]

### Customer self-registration flow
1. User opens Customer Registration screen.[file:11]
2. User fills all mandatory fields: mobile number, name, company name, GST number, email, password.[file:11]
3. Frontend validates required fields and field formats before submit. **Recommended default**.
4. Backend creates auth user with user type `Customer` and status `Request`.[file:11]
5. UI redirects to Registration Pending Approval screen.[file:11]

### Admin customer approval flow
1. Admin or Salesperson opens Customer Approval Queue.[file:11]
2. User reviews pending customer records with entered company/contact details.[file:11]
3. Approver selects Approve action.
4. UI confirms action and submits approval mutation.
5. Customer status changes to `Approved`, and user can log in.[file:11]

### Fixed product order flow
1. Customer opens Product Listing.[file:11]
2. Customer browses or searches products and opens Product Detail if needed.[file:11]
3. Customer clicks Add to Cart.[file:11]
4. Customer opens Cart and enters Number of Boxes Required per line item.[file:11]
5. Customer reviews cart and places order.[file:11]
6. UI shows order creation success and created order detail.
7. Admin/Salesperson later approves and updates status through internal order screens.[file:11]

### Custom order flow
1. Customer opens Custom Order Form.[file:11]
2. Customer fills material, label size, core size, winding type, labels per roll, rolls per box, boxes required, and additional notes.[file:11]
3. Frontend validates required fields.[file:11]
4. Customer submits request.
5. UI shows submitted confirmation with initial status `Placed` and later status progression through approval, processing, dispatch, and delivery.[file:11]

### Admin order processing flow
1. Admin or Salesperson opens Orders List.[file:11]
2. User filters by order type or status. **Recommended default**.
3. User opens Order Detail.[file:11]
4. User approves order if required and updates lifecycle status through allowed transitions.[file:11]
5. UI appends status history and reflects latest status in lists and reports.[file:11]

## 5. Responsive Design Requirements
The product serves both internal business users and customers, so the UI must work well on desktop operations screens and smaller mobile customer flows.[file:11] Internal admin tables will be desktop-first but must still remain usable on tablet widths, while customer browsing and ordering should follow a mobile-first pattern. **Recommended default**.

### Breakpoints
- `xs`: 0–479px for narrow mobile. **Recommended default**.
- `sm`: 480–639px for standard mobile. **Recommended default**.
- `md`: 640–767px for large mobile / small tablet. **Recommended default**.
- `lg`: 768–1023px for tablet. **Recommended default**.
- `xl`: 1024–1279px for laptop. **Recommended default**.
- `2xl`: 1280px+ for desktop admin workflows. **Recommended default**.

### Mobile-first rules
- Build customer-facing pages mobile-first with single-column layouts by default. **Recommended default**.
- Product cards stack vertically on mobile and move to 2–4 column grids only from `md` or `lg`. **Recommended default**.
- Cart actions and primary checkout CTA remain visible without requiring horizontal scrolling. **Recommended default**.
- Custom order form collapses into logical field groups with sticky submit footer on mobile if necessary. **Recommended default**.
- Admin data tables may switch to card/list mode below `lg` if wide columns become unreadable. **Recommended default**.
- Sidebar becomes collapsible drawer on tablet/mobile; desktop retains persistent sidebar. **Recommended default**.

### Layout behavior
- Minimum tap target: 44x44px. **Recommended default**.
- Form labels stay visible; placeholders are never the only labels. **Recommended default**.
- No horizontal page overflow on any primary screen. **Recommended default**.
- Dense internal tables should prioritize filterability over displaying every column at once on smaller screens. **Recommended default**.

## 6. State Management
The PDF defines multiple server-backed entities such as users, masters, products, stock, customers, carts, orders, and reports.[file:11] The frontend should separate server state from local UI state so data fetching stays predictable and interaction code remains simple.

### Client state
- Sidebar open/closed state. **Recommended default**.
- Active modal/dialog state. **Recommended default**.
- Form dirtiness, validation state, and unsaved changes prompts. **Recommended default**.
- Local filter UI before URL sync, where needed. **Recommended default**.
- Lightweight optimistic cart quantity edits. **Recommended default**.

### Server state
- Authenticated user and role context. **Recommended default**.
- Users list, masters lists, products, stock records, customers, orders, status history, report datasets.[file:11]
- Pending approval counts and order status counts for dashboard widgets. **Recommended default**.

### Caching strategy
- Use server components for initial page data on protected routes when SEO is irrelevant but fast first render matters. **Recommended default**.
- Use TanStack Query for client-refreshable lists, polling dashboards, and mutation invalidation. **Recommended default**.
- Cache stable master data such as core sizes and winding types longer than volatile entities such as stock and orders. **Recommended default**.
- Invalidate products cache after product CRUD, stock cache after stock update, customers cache after approval/toggle, and orders cache after approval/status update. **Recommended default**.
- Cart should use optimistic UI cautiously and reconcile with backend after each mutation. **Recommended default**.

### Suggested ownership model
| State Type | Recommended Owner |
|---|---|
| Auth/session | Server layout + auth context |
| Filters/pagination/sort | URL search params + page component |
| Form state | React Hook Form |
| Server entities | TanStack Query / server components |
| Cart interaction | Query cache plus optional lightweight local store |
| Theme/UI prefs | Client context |

## 7. API Integration Points
The PDF does not define endpoint names, but each screen clearly implies backend operations around authentication, user management, masters, products, stock, customers, orders, and reports.[file:11] The frontend contract below uses logical endpoint groups that can be implemented as REST handlers, server actions, or typed service functions.

### Authentication
- Login page → `POST /auth/login` or Supabase sign-in action. **Recommended default**.
- Registration page → `POST /auth/register-customer`.[file:11]
- Forgot password → `POST /auth/forgot-password`. **Recommended default**.
- Reset password → `POST /auth/reset-password`. **Recommended default**.
- Session bootstrap → `GET /auth/me`. **Recommended default**.

### Admin: Users
- Users List → `GET /admin/users`.[file:11]
- Add User → `POST /admin/users`.[file:11]
- Edit User → `PATCH /admin/users/:id`.[file:11]
- Enable/Disable User → `PATCH /admin/users/:id/status`.[file:11]

### Admin: Masters
- Paper Type → `GET/POST/PATCH/DELETE /admin/masters/paper-types`.[file:11]
- Paper Color → `GET/POST/PATCH/DELETE /admin/masters/paper-colors`.[file:11]
- Core Size → `GET/POST/PATCH/DELETE /admin/masters/core-sizes`.[file:11]
- Label Size → `GET/POST/PATCH/DELETE /admin/masters/label-sizes`.[file:11]
- Winding Type → `GET /admin/masters/winding-types`; static or controlled values.[file:11]

### Admin: Products and Stock
- Products List / Detail → `GET /admin/products`, `GET /admin/products/:id`.[file:11]
- Add Product → `POST /admin/products`.[file:11]
- Edit Product → `PATCH /admin/products/:id`.[file:11]
- Delete Product → `DELETE /admin/products/:id`.[file:11]
- Stock List → `GET /admin/stock`.[file:11]
- Stock Update → `PATCH /admin/stock/:productId`.[file:11]

### Admin: Customers
- Customers List → `GET /admin/customers`.[file:11]
- Customer Detail → `GET /admin/customers/:id`. **Recommended default**.
- Approve Customer → `PATCH /admin/customers/:id/approve`.[file:11]
- Add Customer → `POST /admin/customers`.[file:11]
- Enable/Disable Customer Login → `PATCH /admin/customers/:id/status`.[file:11]

### Admin: Orders and Reports
- Orders List → `GET /admin/orders`.[file:11]
- Order Detail → `GET /admin/orders/:id`.[file:11]
- Approve Order → `PATCH /admin/orders/:id/approve`.[file:11]
- Update Order Status → `PATCH /admin/orders/:id/status`.[file:11]
- Order Report → `GET /admin/reports/orders`.[file:11]
- Product Report → `GET /admin/reports/products`.[file:11]
- Customer Report → `GET /admin/reports/customers`.[file:11]
- CSV Export → `GET /admin/reports/:type/export?format=csv`. **Recommended default**.

### Customer panel
- Profile View → `GET /customer/profile`.[file:11]
- Product Listing / Detail → `GET /customer/products`, `GET /customer/products/:id`.[file:11]
- Add to Cart → `POST /customer/cart/items`.[file:11]
- View Cart → `GET /customer/cart`.[file:11]
- Update Cart Quantity → `PATCH /customer/cart/items/:id`.[file:11]
- Remove Cart Item → `DELETE /customer/cart/items/:id`.[file:11]
- Place Fixed Product Order → `POST /customer/orders/from-cart`.[file:11]
- Submit Custom Order → `POST /customer/orders/custom`.[file:11]
- Orders List → `GET /customer/orders`.[file:11]
- Order Detail / Status History → `GET /customer/orders/:id`.[file:11]

## 8. Error States & Loading States
The PDF defines multiple asynchronous workflows such as registration approval, product listing, cart operations, and order status updates.[file:11] The frontend must communicate these states clearly so users always understand whether an action is in progress, blocked, failed, or completed.

### Loading states
- Full-page skeleton for first-load authenticated screens. **Recommended default**.
- Table row skeletons for admin lists. **Recommended default**.
- Card skeletons for customer product listing. **Recommended default**.
- Inline spinner for submit buttons during add/edit/update actions. **Recommended default**.
- Step overlay or disabled form during registration, order placement, and status updates. **Recommended default**.

### Error states
- Login failure: generic invalid credential message, never revealing which field failed. **Recommended default**.
- Pending approval login: dedicated blocking state explaining that customer approval is required before access.[file:11]
- Forbidden page: role-based access denied state. **Recommended default**.
- Product fetch failure: retryable error block on list/detail screens. **Recommended default**.
- Cart mutation failure: inline row-level error plus rollback of optimistic quantity change. **Recommended default**.
- Order placement failure: preserve cart contents and show non-destructive retry path. **Recommended default**.
- Admin mutation failure: inline form error summary and field-level messages. **Recommended default**.
- Report export failure: toast plus inline retry action. **Recommended default**.

### Empty states
- No products available. **Recommended default**.
- Empty cart before order placement.[file:11]
- No pending customer approvals. **Recommended default**.
- No orders found for selected filter. **Recommended default**.
- No report data for chosen filters. **Recommended default**.

## 9. Accessibility Requirements
The application includes forms, dashboards, tables, and status workflows across both internal and customer-facing panels.[file:11] The frontend should target **WCAG 2.1 AA** as the baseline accessibility level. **Recommended default**.

### Core requirements
- Use semantic page structure with one `h1` per page and proper heading hierarchy. **Recommended default**.
- Every form field must have a persistent label, required-state indication, and associated error text. **Recommended default**.
- Tables must expose accessible headers and row meaning. **Recommended default**.
- Dialogs, drawers, and menus must trap focus and restore focus on close. **Recommended default**.
- All interactive controls must be reachable and usable by keyboard. **Recommended default**.
- Status badges should not rely on color alone; include text labels such as `Approved`, `Processing`, `Cancelled`.[file:11]
- Order timelines and step indicators should be screen-reader friendly with ordered semantics. **Recommended default**.
- Contrast ratio should meet WCAG AA for text and UI states. **Recommended default**.
- Use ARIA only where native HTML is insufficient, especially for custom comboboxes, dialogs, and live regions. **Recommended default**.

### Announcements and feedback
- Use polite live regions for success toasts and asynchronous completions. **Recommended default**.
- Use assertive live regions only for blocking errors or critical session issues. **Recommended default**.
- Validation should announce field errors programmatically. **Recommended default**.

## 10. Design Tokens / Theming
The PDF does not define a visual identity, but the system is a business-focused B2B application with internal admin usage and customer self-service ordering.[file:11] The frontend should therefore use a clean, neutral, operational visual system with strong readability, restrained accent colors, and consistent status semantics. **Recommended default**.

### Color system
- Primary brand/action color: deep teal or blue-teal for primary actions and active states. **Recommended default**.
- Neutral surfaces: layered light grays or warm neutrals for app backgrounds, cards, and table surfaces. **Recommended default**.
- Semantic colors: success for Approved/Delivered, warning for Pending/Processing, error for Cancelled/failed actions, info for Placed/Dispatched if needed. **Recommended default** inferred from order and account statuses.[file:11]
- Dark mode support should be optional in v1; if included, it must preserve status contrast and table readability. **Recommended default**.

### Typography
- Font family: modern sans-serif such as Inter, Geist, or General Sans for operational clarity. **Recommended default**.
- Type scale:
  - Page title: 24–30px
  - Section heading: 18–20px
  - Body: 14–16px
  - Table/meta text: 12–14px
- Use medium/semibold weights for labels and status headings. **Recommended default**.

### Spacing and sizing
- Use a 4px spacing scale with common tokens such as 4, 8, 12, 16, 24, 32, 40, 48. **Recommended default**.
- Standard control height: 40–44px. **Recommended default**.
- Card and panel radius: 8–12px. **Recommended default**.
- Table row height should remain compact but readable for internal efficiency. **Recommended default**.

### Status token suggestions
| Status | Suggested UI treatment |
|---|---|
| Request | Neutral/warning badge with pending icon.[file:11] |
| Approved | Success badge.[file:11] |
| Draft | Neutral badge.[file:11] |
| Placed | Info badge.[file:11] |
| Pending for Approval | Warning badge.[file:11] |
| Processing | Warning/info badge with progress emphasis.[file:11] |
| Dispatched | Info badge.[file:11] |
| Cancelled | Error badge.[file:11] |
| Delivered | Success badge.[file:11] |

## Suggested frontend route map
A practical route structure for the application is shown below. This route map is a **Recommended default** implementation pattern for the required module structure.[file:11]

```text
/
/login
/register
/pending-approval
/forgot-password
/reset-password

/admin
/admin/users
/admin/users/new
/admin/users/:id/edit
/admin/masters/paper-types
/admin/masters/paper-colors
/admin/masters/core-sizes
/admin/masters/label-sizes
/admin/masters/winding-types
/admin/products
/admin/products/new
/admin/products/:id/edit
/admin/stock
/admin/customers
/admin/customers/:id
/admin/orders
/admin/orders/:id
/admin/reports/orders
/admin/reports/products
/admin/reports/customers

/customer
/customer/profile
/customer/products
/customer/products/:id
/customer/cart
/customer/custom-order
/customer/orders
/customer/orders/:id
```

## Implementation priorities
The most important frontend delivery order for this system is:
1. Shared authentication and role-based protected layouts.[file:11]
2. Customer registration and approval-gated access.[file:11]
3. Customer product listing, product detail, cart, and fixed order placement.[file:11]
4. Custom order form and submission confirmation.[file:11]
5. Admin customer approval queue and order management.[file:11]
6. Products, masters, stock, and reports modules.[file:11]

This sequencing matches the business goal of enabling customers to register and place orders while allowing the internal team to manage customers, products, stock, and order processing from a centralized Admin Panel.[file:11]
