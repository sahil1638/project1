# Technical Architecture Document
## Label B2B Platform

**Version:** 1.0
**Tech Stack:** Next.js · Supabase · Vercel
**Status:** Draft

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture Diagrams](#3-architecture-diagrams)
4. [Component Breakdown](#4-component-breakdown)
5. [Data Models](#5-data-models)
6. [API Design Principles](#6-api-design-principles)
7. [Infrastructure & Deployment](#7-infrastructure--deployment)
8. [Scalability & Performance Strategy](#8-scalability--performance-strategy)
9. [Key Technical Decisions & Trade-offs](#9-key-technical-decisions--trade-offs)

---

## 1. System Overview

The Label B2B Platform is a web-based ordering and operations system for a label manufacturing company. It connects two distinct audiences through a single authenticated interface: B2B customers who browse and place label orders, and internal staff (Admins and Salespersons) who manage the complete operational lifecycle from a centralized Admin Panel.

The system is designed as a monolithic Next.js web application backed by Supabase (PostgreSQL + Auth + Realtime + Storage) and deployed on Vercel. It deliberately avoids microservices complexity at this stage, instead using Supabase's Row-Level Security (RLS) as the primary data isolation boundary between roles.

### 1.1 High-Level Architecture Pattern

The platform follows a full-stack monolith architecture using the Next.js App Router paradigm:

- **Server Components** for data-heavy, read-focused pages (product listings, order history, reports)
- **Client Components** for interactive elements (cart, forms, status updates, notifications)
- **Supabase** as a Backend-as-a-Service layer providing PostgreSQL, Auth, Realtime subscriptions, and file storage
- **Vercel Edge Network** for global CDN, serverless function hosting, and zero-config CI/CD
- **Server Actions** for form mutations (order placement, admin approvals, status updates) replacing a separate REST API layer

### 1.2 Two-Panel Architecture

The application presents two distinct panel experiences sharing the same codebase and authentication system:

| Panel | Purpose & Users |
|---|---|
| Admin Panel | Used by Admins and Salespersons. Full operational control: users, masters, products, stock, customers, orders, reports. Salespersons cannot access User Management. |
| Customer Panel | Used by approved B2B customers. Browse products, manage cart, place fixed/custom orders, view order history and notifications. |
| Shared Authentication | Single login page routes all three user types (Admin, Salesperson, Customer) to their respective panel via Next.js middleware. |

### 1.3 Core Business Flows

- Customer self-registration → Admin approval → Customer login
- Product catalog management (Admin) → Customer browsing → Cart → Fixed order placement
- Custom order form submission → Same approval/fulfillment lifecycle as fixed orders
- Order lifecycle: Placed → Pending Approval → Approved → Processing → Dispatched → Delivered (or Cancelled)
- In-app notifications on key lifecycle events (registration approval, order status changes)
- CSV report generation and export (Orders, Products, Customers)

---

## 2. Tech Stack

### 2.1 Frontend

| Technology | Version / Detail | Role |
|---|---|---|
| Next.js | 14.x (App Router) | Full-stack React framework; SSR, SSG, Server Actions, API routes |
| React | 18.x | UI component model; concurrent rendering, Suspense |
| TypeScript | 5.x | Type safety across all components, server actions, and Supabase queries |
| Tailwind CSS | 3.x | Utility-first styling; consistent design tokens without a separate component library |
| shadcn/ui | Latest | Accessible component primitives (Radix UI base); tables, dialogs, dropdowns, forms |
| React Hook Form | 7.x | Form state management with validation (registration, custom order form, product add/edit) |
| Zod | 3.x | Schema validation for forms and Server Action input; shared between client and server |
| TanStack Query | 5.x | Client-side data fetching, caching, and background sync for dynamic data |
| Lucide React | Latest | Icon set consistent with shadcn/ui design system |

### 2.2 Backend & Database

| Technology | Service | Role |
|---|---|---|
| Supabase Auth | Managed | JWT-based auth; user creation, session management, magic links, password reset |
| Supabase PostgreSQL | Managed | Primary relational database; all application data stored here |
| Supabase RLS | Built-in | Row-Level Security policies enforce data access per user role at database level |
| Supabase Realtime | Managed | WebSocket-based pub/sub for live notification delivery and order status updates |
| Supabase Storage | Managed | File storage for any future document attachments (e.g. custom order spec files) |
| Next.js Server Actions | Built-in | Mutation layer replacing a dedicated REST API for form submissions and admin actions |
| Supabase Edge Functions | Deno | Serverless functions for async tasks: notification fan-out, report CSV generation |

> **ASSUMPTION:** Supabase Edge Functions (Deno runtime) are assumed for background tasks such as notification dispatch and CSV generation. If these are too heavy for initial scope, they can be replaced with Vercel Serverless Functions calling Supabase directly.

### 2.3 Infrastructure & DevOps

| Technology | Role |
|---|---|
| Vercel | Primary hosting platform; serverless Next.js deployment, Edge Network CDN, preview deployments per PR |
| Supabase Cloud | Managed PostgreSQL, Auth, Realtime, Storage — no database server management required |
| GitHub | Source control; Git-based branching strategy |
| Vercel CI/CD | Automatic builds and deployments triggered by GitHub push/merge events |
| Supabase Migrations | Database schema version control via `supabase db push` / migration files |

### 2.4 Third-Party Services

| Service | Purpose | Required? |
|---|---|---|
| Resend / SendGrid | Email delivery for notification secondary channel | Should (v2) |
| Sentry | Error monitoring and performance tracing | Should |
| PostHog / Plausible | Product analytics and usage tracking | Could |
| Supabase Vault | Secure storage of sensitive configuration values or secrets | Should |

> **ASSUMPTION:** Email notification service (Resend or SendGrid) is recommended but deferred to v2. In-app notifications via Supabase Realtime are the v1 requirement. The specific email provider is not mandated by the source document.

---

## 3. Architecture Diagrams

### 3.1 System Context Diagram

```
EXTERNAL USERS                     VERCEL EDGE NETWORK
==================                 ==========================

[Customer Browser]  ──HTTPS──►  [ Next.js App (App Router) ]
[Admin Browser   ]  ──HTTPS──►  |  /app/(admin)/*           |
[Salesperson     ]  ──HTTPS──►  |  /app/(customer)/*        |
                                |  /api/* (Route Handlers)  |
                                |  Server Actions           |
                                ============================
                                           |
                               ┌───────────┼────────────┐
                               ▼           ▼            ▼
                     ┌──────────────┐ ┌──────────┐ ┌──────────────┐
                     │ Supabase     │ │Supabase  │ │ Supabase     │
                     │ Auth (JWT)   │ │PostgreSQL│ │ Realtime     │
                     │              │ │  + RLS   │ │ (WebSocket)  │
                     └──────────────┘ └──────────┘ └──────────────┘
                                           |
                               ┌───────────┼──────────┐
                               ▼                      ▼
                     ┌─────────────────┐    ┌──────────────────┐
                     │ Supabase Edge   │    │ Supabase Storage │
                     │ Functions       │    │ (File assets)    │
                     │ (Notifications, │    └──────────────────┘
                     │  CSV Reports)   │
                     └─────────────────┘
```

### 3.2 Request Flow — Customer Placing an Order

```
Customer Browser
      |
      |── GET /products ──────────────────────► Next.js Server Component
      |                                              |
      |                                              |── SELECT * FROM products
      |                                              |   (Supabase RLS: customer
      |                                              |    only sees active rows)
      |                                              ▼
      |◄── Rendered HTML (SSR) ─────────────── Supabase PostgreSQL
      |
      |── POST /cart (Server Action) ─────────► Server Action (mutation)
      |   { product_id, quantity }                   |
      |                                              |── INSERT cart_items
      |                                              |   (RLS: own rows only)
      |
      |── POST /orders (Server Action) ────────► Server Action
      |   { from cart }                              |
      |                                              |── INSERT orders
      |                                              |   status = 'placed'
      |                                              |
      |                                              |── Supabase Realtime
      |                                              |   NOTIFY admin channel
      |
Admin Browser ◄── Realtime push (new order notification) ────────────────►
```

### 3.3 Role-Based Access Control Flow

```
POST /api/auth/login
      |
      ▼
Supabase Auth verifies credentials
      |
      ▼
JWT issued with: { user_id, user_type: 'admin'|'salesperson'|'customer' }
      |
      ▼
Next.js Middleware intercepts all requests
      |
      |── user_type === 'customer'    ►  redirect /customer/*
      |── user_type === 'admin'       ►  redirect /admin/*
      |── user_type === 'salesperson' ►  redirect /admin/* (no /users/*)
      |── unauthenticated             ►  redirect /login

Supabase RLS (parallel enforcement at DB level):
      |── customers:    see only own orders, own cart
      |── salesperson:  see all orders, customers, products, stock
      |                 but NOT auth.users table (admin-only)
      |── admin:        full access to all tables
```

---

## 4. Component Breakdown

### 4.1 Next.js Route Structure

```
app/
├── (auth)/
│   ├── login/page.tsx           # Shared login for all user types
│   └── register/page.tsx        # Customer self-registration only
│
├── (admin)/                     # Protected: Admin + Salesperson
│   ├── layout.tsx               # Admin shell, nav sidebar
│   ├── dashboard/page.tsx       # Overview stats
│   ├── users/                   # ADMIN ONLY (middleware guard)
│   │   ├── page.tsx             # User list
│   │   └── [id]/page.tsx        # Edit user
│   ├── masters/                 # Paper, Color, Core, Label Size
│   ├── products/
│   │   ├── page.tsx             # Product list
│   │   ├── new/page.tsx         # Add product
│   │   └── [id]/edit/page.tsx   # Edit product
│   ├── stock/page.tsx           # Stock management
│   ├── customers/
│   │   ├── page.tsx             # Customer list + approval queue
│   │   └── [id]/page.tsx        # Customer detail
│   ├── orders/
│   │   ├── page.tsx             # All orders list
│   │   └── [id]/page.tsx        # Order detail + status update
│   └── reports/
│       ├── orders/page.tsx
│       ├── products/page.tsx
│       └── customers/page.tsx
│
├── (customer)/                  # Protected: Customers only
│   ├── layout.tsx               # Customer shell, top nav
│   ├── profile/page.tsx         # View-only profile
│   ├── products/
│   │   ├── page.tsx             # Product listing
│   │   └── [id]/page.tsx        # Product detail + Add to Cart
│   ├── cart/page.tsx            # Cart management + place order
│   ├── custom-order/page.tsx    # Custom order form
│   └── orders/
│       ├── page.tsx             # My orders list
│       └── [id]/page.tsx        # Order detail + status history
│
├── api/
│   ├── auth/callback/route.ts   # Supabase OAuth callback
│   └── reports/[type]/route.ts  # CSV stream endpoint
│
└── middleware.ts                # Auth check + role-based redirect
```

### 4.2 Module Responsibilities

#### Authentication Module

| Component | Responsibility |
|---|---|
| `middleware.ts` | Intercepts all requests. Validates Supabase session JWT. Routes to correct panel by user_type. Blocks salesperson from `/admin/users/*`. |
| `login/page.tsx` | Single login form for all user types. On success, middleware handles redirect. |
| `register/page.tsx` | Customer self-registration form. Creates Supabase auth user + profile row with `status = 'request'`. Triggers admin notification. |
| Supabase Auth | Issues and validates JWTs. Stores `user_type` in user metadata. Handles session refresh automatically. |

#### Admin — User Management

| Component | Responsibility |
|---|---|
| `users/page.tsx` | List all Admin and Salesperson accounts. Enable/disable toggle. Admin-only route guarded at middleware. |
| Server Actions | `createUser()`, `updateUser()`, `toggleUserStatus()` — call Supabase Admin API (service role key, server-side only). |

#### Admin — Masters

| Component | Responsibility |
|---|---|
| `masters/` pages | CRUD UI for: Paper Type, Paper Color, Core Size, Label Size. Winding Type is a fixed enum (In/Out), no UI needed. |
| Server Actions | Inline create/edit/delete mutations. Soft-delete pattern recommended (`is_active` flag) to protect existing product references. |

#### Admin — Products

| Component | Responsibility |
|---|---|
| `products/` pages | Product list with search/filter. Add and Edit forms using master data dropdowns. |
| `ProductForm` component | Shared form for Add/Edit. Populates Label Size, Core Size, Winding Type from master tables. Validates required fields with Zod. |
| Server Actions | `createProduct()`, `updateProduct()`, `deleteProduct()` — only accessible by Admin/Salesperson (enforced by RLS + middleware). |

#### Admin — Stock Management

| Component | Responsibility |
|---|---|
| `stock/page.tsx` | Table of all products with current roll count and derived box count. Inline edit for stock quantity. |
| Server Actions | `updateStock(product_id, roll_count)`. Stock is never exposed to customer-role queries (RLS policy on stock table). |

#### Admin — Customer Management

| Component | Responsibility |
|---|---|
| `customers/page.tsx` | Tabbed view: All Customers | Pending Approval. Approve, disable, view detail actions. |
| Server Actions | `approveCustomer()`, `disableCustomer()`, `createCustomerByAdmin()`. Approval triggers notification to customer. |

#### Admin — Order Management

| Component | Responsibility |
|---|---|
| `orders/page.tsx` | Filterable order list (by status, type, date). Accessible by Admin and Salesperson. |
| `orders/[id]/page.tsx` | Full order detail. Status update dropdown. Order type (Fixed/Custom) determines which fields are shown. |
| Server Actions | `approveOrder()`, `updateOrderStatus()`, `cancelOrder()`. Each status transition writes to `order_status_history`. |

#### Admin — Reports

| Component | Responsibility |
|---|---|
| `reports/` pages | Filter controls per report type. Rendered data table preview. CSV download button. |
| `api/reports/[type]/route.ts` | Streams CSV response. Applies filters from query params. Uses Node.js Readable stream piped through Response for memory-efficient large exports. |

#### Notification System

| Component | Responsibility |
|---|---|
| `notifications` table | Stores in-app notifications: `id`, `user_id`, `type`, `message`, `read`, `created_at`. |
| Supabase Realtime | Customer and Admin browsers subscribe to their own notification channel. New rows trigger live push without polling. |
| `NotificationBell` | Client component in both panel layouts. Shows unread count badge. Marks as read on open. |
| Server Actions / Edge Functions | Triggered after status changes, approvals, new orders to INSERT notification rows. |

#### Customer — Cart & Orders

| Component | Responsibility |
|---|---|
| `cart/page.tsx` | Renders cart items. Quantity input per item (boxes). Remove item. Place Order button triggers Server Action. |
| `cart_items` table | Persisted server-side (not localStorage). Tied to customer `user_id`. Cleared on order placement. |
| `custom-order/page.tsx` | Custom spec form with all required fields. On submit: creates order with `type = 'custom'`. Same lifecycle as fixed. |
| `orders/` pages | My Orders list + detail view with `status_history` timeline. Read-only for customers. |

---

## 5. Data Models

### 5.1 Entity Relationship Overview

```
[auth.users]  (Supabase managed)
      |  1
      ▼  1
[profiles]  user_type, status, company_name, gst_number ...
      |  1
      |                                           [master tables]
  ┌───┴────────────────────┐                      paper_types
  |                         |                      paper_colors
  ▼ 0..*               0..* ▼                      core_sizes
[cart_items]            [orders]                   label_sizes
  |  N                    |  1
  |                       |
  ▼  1               0..* ▼
[products] ◄──────── [order_items]
  |  1                    |
  |                       ▼  N
[stock]            [order_status_history]

[notifications] ──► [profiles]  (user_id FK)
```

### 5.2 Core Table Definitions

#### profiles

```sql
CREATE TABLE profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type       TEXT NOT NULL CHECK (user_type IN ('admin','salesperson','customer')),
  status          TEXT NOT NULL DEFAULT 'approved'
                       CHECK (status IN ('request','approved','disabled')),
  name            TEXT NOT NULL,
  mobile_number   TEXT NOT NULL,
  company_name    TEXT,          -- required for customers
  gst_number      TEXT,          -- required for customers
  email           TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### products

```sql
CREATE TABLE products (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material              TEXT NOT NULL,
  label_size_id         UUID REFERENCES label_sizes(id),
  ups                   INTEGER NOT NULL,   -- units per sheet/roll
  core_size_id          UUID REFERENCES core_sizes(id),
  winding_type          TEXT NOT NULL CHECK (winding_type IN ('in','out')),
  rolls_per_box         INTEGER NOT NULL,
  labels_per_roll       INTEGER NOT NULL,
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### stock

```sql
CREATE TABLE stock (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID NOT NULL UNIQUE REFERENCES products(id),
  roll_count      INTEGER NOT NULL DEFAULT 0,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by      UUID REFERENCES auth.users(id)
);

-- Derived: box_count = roll_count / products.rolls_per_box
-- Exposed only to admin/salesperson via RLS
```

#### orders

```sql
CREATE TABLE orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES profiles(id),
  order_type          TEXT NOT NULL CHECK (order_type IN ('fixed','custom')),
  status              TEXT NOT NULL DEFAULT 'placed'
                           CHECK (status IN (
                             'draft','placed','pending_approval',
                             'approved','processing','dispatched',
                             'delivered','cancelled'
                           )),
  notes               TEXT,            -- customer notes / custom order details
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### order_items

```sql
CREATE TABLE order_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id        UUID REFERENCES products(id),  -- NULL for custom orders
  -- Custom order fields (populated when order_type = 'custom')
  custom_material          TEXT,
  custom_label_size        TEXT,
  custom_core_size         TEXT,
  custom_winding_type      TEXT,
  custom_labels_per_roll   INTEGER,
  custom_rolls_per_box     INTEGER,
  -- Common
  boxes_required    INTEGER NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### order_status_history

```sql
CREATE TABLE order_status_history (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status        TEXT NOT NULL,
  changed_by    UUID REFERENCES auth.users(id),
  changed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  note          TEXT
);

-- Trigger: auto-insert on orders.status UPDATE
```

#### notifications

```sql
CREATE TABLE notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type          TEXT NOT NULL,  -- 'order_status','registration_approved',
                               --  'new_order','new_registration'
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  reference_id  UUID,          -- order_id or profile_id for deep linking
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### cart_items

```sql
CREATE TABLE cart_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id        UUID NOT NULL REFERENCES products(id),
  boxes_required    INTEGER NOT NULL DEFAULT 1,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, product_id)
);
```

### 5.3 Master Tables

| Table | Columns | Notes |
|---|---|---|
| `paper_types` | id, name, is_active, created_at | Add/Edit/Delete via Admin Masters |
| `paper_colors` | id, name, is_active, created_at | Add/Edit/Delete via Admin Masters |
| `core_sizes` | id, value, unit, is_active, created_at | e.g. 3 inch, 1 inch |
| `label_sizes` | id, width, height, unit, is_active, created_at | e.g. 100x150mm |

> **ASSUMPTION:** Soft-delete (`is_active = false`) is used for master records instead of hard DELETE, to prevent foreign key violations from products referencing deleted masters.

### 5.4 Row-Level Security Policies (Summary)

| Table | Customer | Salesperson | Admin |
|---|---|---|---|
| `profiles` | Own row only (SELECT) | All rows (SELECT) | Full access |
| `products` | Active products (SELECT only) | Full access | Full access |
| `stock` | NO ACCESS | SELECT only | Full access |
| `cart_items` | Own rows only | NO ACCESS | NO ACCESS |
| `orders` | Own orders only | All orders | Full access |
| `order_items` | Own order items only | All order items | Full access |
| `order_status_history` | Own order history only | All history | Full access |
| `notifications` | Own notifications only | Own notifications only | Full access |
| Master tables | SELECT only (active rows) | SELECT only | Full access |

---

## 6. API Design Principles

### 6.1 Approach: Server Actions over REST API

The primary data mutation layer uses Next.js Server Actions rather than a traditional REST API. This is appropriate because:

- All data operations originate from within the Next.js application (no external consumers in v1)
- Server Actions provide type-safe end-to-end mutations without a separate API contract
- Zod validation runs on the server inside the action, preventing invalid data reaching the database
- No API versioning overhead for internal-only operations
- Supabase client with service role key can be used safely in Server Actions (never exposed to client)

> **ASSUMPTION:** If a mobile app or third-party integration is added in a future version, a REST API layer (Next.js Route Handlers) should be introduced at that point. The v1 Server Action approach does not preclude this.

### 6.2 Route Handlers (REST) — Limited Use Cases

Next.js Route Handlers (`app/api/`) are used only where streaming or non-React responses are required:

| Endpoint | Method | Purpose |
|---|---|---|
| `api/auth/callback` | GET | Supabase Auth OAuth/magic link callback handler |
| `api/reports/orders` | GET | Stream CSV response for order report export |
| `api/reports/products` | GET | Stream CSV response for product report export |
| `api/reports/customers` | GET | Stream CSV response for customer report export |

### 6.3 Authentication Strategy

| Concern | Implementation |
|---|---|
| Auth Provider | Supabase Auth — email/password. JWT issued on login with `user_type` in metadata. |
| Session Storage | Supabase manages sessions via httpOnly cookies (SSR-compatible with `@supabase/ssr` package). |
| Middleware Guard | Next.js `middleware.ts` reads session on every request. Unauthenticated users redirect to `/login`. |
| Role Enforcement | Two layers: (1) middleware prevents UI access to wrong panel, (2) Supabase RLS blocks data access at DB level even if middleware is bypassed. |
| Service Role Key | Used only in Server Actions and Route Handlers (server-side). Never exposed to client bundle. |
| Customer Approval | Approved customers have `profile.status = 'approved'`. Middleware checks this on login; `'request'` status redirects to a pending screen. |
| Salesperson Guard | Middleware checks `user_type !== 'admin'` AND path starts with `/admin/users` — redirects to dashboard. |

### 6.4 Data Fetching Strategy

| Scenario | Approach |
|---|---|
| Initial page data (SSR) | Next.js Server Components fetch directly from Supabase on the server. Fast TTFB, no client-side loading state. |
| Mutations (forms, actions) | Next.js Server Actions with Zod validation. Optimistic UI updates where appropriate. |
| Real-time notifications | Supabase Realtime channel subscription in Client Components. `notifications` table INSERT triggers push. |
| Report generation | Route Handler streams CSV from a Supabase query. Chunked response prevents memory issues on large exports. |
| Client-side dynamic data | TanStack Query for data that needs background refresh (e.g. notification count badge). |

### 6.5 Validation & Error Handling

- All Server Action inputs validated with Zod schemas before any DB operation
- Server Actions return typed result objects: `{ success: boolean, error?: string, data?: T }`
- Client components show inline field errors from Zod using React Hook Form's resolver
- Unhandled server errors caught by Next.js `error.tsx` boundary per route segment
- Supabase query errors logged to Sentry (production) and console (development)
- HTTP 401 from expired session triggers automatic redirect to login via middleware

---

## 7. Infrastructure & Deployment

### 7.1 Hosting Architecture

| Layer | Provider & Configuration |
|---|---|
| Application Hosting | Vercel — Next.js deployed as serverless functions per route. Static assets served from Vercel Edge Network CDN. |
| Database | Supabase Cloud — managed PostgreSQL. Connection pooling via PgBouncer (built into Supabase). No manual DB server management. |
| Auth Service | Supabase Auth — co-located with DB. JWTs verified at both middleware and database level. |
| Realtime | Supabase Realtime — managed WebSocket server. Notifications channel per `user_id`. |
| File Storage | Supabase Storage — S3-compatible object store behind Supabase CDN. |
| Edge Functions | Supabase Edge Functions (Deno) — notification dispatch, async CSV generation for large datasets. |
| DNS / SSL | Vercel manages DNS and automatic TLS certificates via Let's Encrypt. |

### 7.2 Environment Variables

| Variable | Used By | Scope |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + Server | Public — safe to expose to browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + Server | Public — safe to expose (RLS enforced) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Secret — never in client bundle. Used in Server Actions / Route Handlers. |
| `NEXT_PUBLIC_APP_URL` | Client + Server | Base URL for redirects and deep links |

### 7.3 Environments

| Environment | Branch | Purpose |
|---|---|---|
| Development | `feature/*` or local | Local development with `.env.local` pointing to a dedicated Supabase development project |
| Preview | Any PR branch | Vercel auto-deploys preview URL per PR. Uses Supabase development project. |
| Staging | `staging` | Mirror of production config. Used for QA and UAT before releases. |
| Production | `main` | Live environment. Separate Supabase project with production database and service keys. |

> **ASSUMPTION:** A separate Supabase project per environment (dev, staging, prod) is strongly recommended to prevent accidental data access across environments. Database migrations are applied per environment via Supabase CLI.

### 7.4 CI/CD Pipeline

```
Developer pushes to feature branch
      |
      ▼
GitHub Actions (on push):
  1. TypeScript type check (tsc --noEmit)
  2. ESLint (next lint)
  3. Unit tests (Vitest, if added)
      |
      ▼  all pass
Vercel Preview Deploy (automatic on PR open)
  → Preview URL shared in PR comment
      |
      ▼  PR approved + merged to main
Vercel Production Deploy (automatic)
  1. Build (next build)
  2. Zero-downtime swap (Vercel atomic deploy)
      |
Supabase Migrations (manual step before or after deploy):
  supabase db push --linked  (applies pending migration files)
```

### 7.5 Database Migration Strategy

- All schema changes committed as numbered migration files in `supabase/migrations/`
- Migration files are SQL; applied via Supabase CLI: `supabase db push`
- Never run raw `ALTER TABLE` in production without a corresponding migration file
- Seed files (`supabase/seed.sql`) used for development master data
- Production seed (initial Winding Types, default Admin user) applied once post-launch

> **ASSUMPTION:** No containerization (Docker in production) is planned. Vercel handles Next.js deployment natively. Supabase manages the database infrastructure. A local Docker Compose (via `supabase start`) is recommended for development to mirror the production Supabase stack locally.

---

## 8. Scalability & Performance Strategy

### 8.1 Current Scale Assumptions

| Metric | Expected Range (v1) |
|---|---|
| Concurrent admin users | 5 – 20 |
| Registered customers | 50 – 500 |
| Orders per month | 200 – 2,000 |
| Products in catalog | 50 – 500 |
| Notification rows | Thousands per month |
| Report CSV rows | Up to 10,000 per export |

At this scale, the current architecture (Vercel serverless + Supabase managed Postgres) has ample headroom. No premature optimization is required, but the following patterns ensure clean scalability.

### 8.2 Database Performance

- Index all foreign keys and frequently filtered columns at migration time:
  - `orders(customer_id)`, `orders(status)`, `order_items(order_id)`
  - `notifications(user_id, is_read)`, `cart_items(customer_id)`
  - `stock(product_id)`, `order_status_history(order_id)`
- Use Supabase connection pooling (PgBouncer) in transaction mode for serverless — prevents connection exhaustion from Vercel function cold starts
- Paginate all list queries (orders, customers, products) — never `SELECT *` without `LIMIT`
- Report queries use date-range filters to prevent full table scans; index `created_at` on `orders`
- Run `EXPLAIN ANALYZE` on critical queries before production launch

### 8.3 Frontend Performance

- Server Components for all data-heavy pages — HTML pre-rendered on server, minimal JS sent to client
- Static product listing pages with ISR (Incremental Static Regeneration) if product catalog changes infrequently
- Next.js `Image` component for any product images (auto-optimization, WebP conversion, lazy loading)
- Route-based code splitting is automatic in Next.js App Router — no manual chunk configuration needed
- Tailwind CSS purges unused styles at build time — minimal CSS bundle

### 8.4 Notification Scalability

- Supabase Realtime scales to thousands of concurrent connections on paid plans
- Notification rows are lightweight (text + UUID). Archive or soft-delete notifications older than 90 days if table grows large
- If notification volume grows significantly, move to a dedicated notification queue (Supabase Edge Function + `pg_notify`) rather than direct INSERT triggers

### 8.5 Report Generation

- CSV reports streamed via Route Handler — never buffer entire dataset in memory
- For very large datasets (10,000+ rows), use Supabase Edge Function to generate CSV and upload to Supabase Storage, then return a signed download URL
- Report queries must always include a date range filter to bound result size

> **ASSUMPTION:** Streaming CSV via Route Handler is sufficient for expected v1 data volumes. Background generation via Edge Function + Storage is an optimization path if reports regularly exceed 10,000 rows.

### 8.6 Caching Strategy

| Data Type | Caching Approach |
|---|---|
| Product listing | Next.js fetch cache (`revalidate: 60`) or ISR — products change infrequently |
| Master data | Cached in Server Component on build; revalidated on admin edit via `revalidatePath()` |
| Order data | No caching — real-time accuracy required. Server Component fetches on every request. |
| Notification count | TanStack Query client cache with 30s stale time + Realtime invalidation on new notification |
| CSV reports | No caching — generated fresh per export with current filters |

---

## 9. Key Technical Decisions & Trade-offs

| Decision | Choice Made | Alternative Considered | Rationale & Trade-off |
|---|---|---|---|
| Full-stack framework | Next.js App Router monolith | Separate Next.js frontend + Express/Fastify API | Monolith reduces operational complexity. Server Actions eliminate boilerplate. Trade-off: harder to expose API to external clients later (solvable with Route Handlers when needed). |
| Mutation layer | Next.js Server Actions | REST API (Route Handlers) | Server Actions provide end-to-end type safety with zero boilerplate for internal-only mutations. Trade-off: non-standard pattern — less familiar to developers who expect a REST layer. |
| Backend / Auth | Supabase (BaaS) | Custom Node.js backend + AWS RDS | Supabase eliminates infrastructure setup, provides RLS, Realtime, Auth, and Storage in one service. Trade-off: vendor lock-in is real — migrating away from Supabase requires significant rework. |
| Access control | Supabase RLS + Next.js middleware (dual layer) | Application-level checks only | Defense in depth: middleware protects UI routing, RLS protects data regardless of how the DB is accessed. Trade-off: RLS policies add complexity and must be tested carefully. |
| Cart persistence | Server-side (`cart_items` table) | Client-side (localStorage or cookies) | Server-side cart survives browser refresh, device switches, and session expiry. Trade-off: every cart update requires a DB write. Acceptable at expected order volumes. |
| Custom orders | Same `orders` table, `order_type = 'custom'`, nullable `product_id` | Separate `custom_orders` table | Unified order lifecycle, single admin view, simpler reporting. Trade-off: nullable `product_id` and `custom_*` columns add schema flexibility but require validation logic to ensure correct fields are populated per type. |
| Notifications | In-app via Supabase Realtime (v1) | Email-first (SendGrid/Resend) | In-app is sufficient for v1 and requires no third-party setup or cost. Email as a secondary channel deferred to v2. Trade-off: customers must be logged in to see notifications. |
| Report export | CSV via streaming Route Handler | PDF export, Excel (.xlsx) | CSV is simpler to generate, universally importable, and explicitly required. PDF/Excel add complexity with no stated requirement. Trade-off: CSV is less presentable than a formatted PDF report. |
| UI component library | shadcn/ui + Tailwind CSS | Material UI, Chakra UI, Ant Design | shadcn/ui components are copied into the project (not an npm dependency), giving full control over styling without version conflict risk. Trade-off: more setup than a turnkey UI library. |
| Database migrations | Supabase CLI migration files | Prisma Migrate | Supabase CLI integrates natively with Supabase projects and supports RLS policy migration. Prisma adds an ORM abstraction layer that conflicts with Supabase's native client patterns. |

### 9.1 Known Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Supabase vendor lock-in | Medium | High | Keep business logic in Next.js Server Actions. Abstract Supabase calls behind a data-access layer to ease future migration. |
| RLS policy misconfiguration | Medium | High | Write integration tests for every RLS policy. Test with each user role. Review with a second engineer. |
| Vercel cold start latency | Medium | Low | Server Components run at the edge; only API Route Handlers have cold starts. Acceptable for this use case. |
| Supabase Realtime connection limits | Low | Medium | Monitor on Supabase dashboard. Upgrade plan tier if concurrent connections approach limit. |
| Report timeout on large datasets | Low | Medium | Implement mandatory date-range filters. Streaming response prevents timeout on Vercel (up to 30s). Use Edge Function for background generation if needed. |
| Password security | Low | High | Delegate fully to Supabase Auth. Enforce minimum password length via Supabase Auth settings. Add password reset flow in v1. |

### 9.2 Future Architecture Considerations

- **Mobile App:** If a native iOS/Android app is required, formalize Route Handlers as a versioned REST API (`/v1/`). Server Actions are not callable from native clients.
- **Third-Party Integrations:** ERP or logistics integrations would use Supabase webhooks (`pg_net` or Edge Functions) to push order status changes to external systems.
- **Email Notifications:** Add Resend or SendGrid in v2. Trigger from the same Server Action that creates notification rows, using a fire-and-forget pattern.
- **Audit Logging:** Add an `audit_log` table with triggers on critical tables (`orders`, `profiles`, `stock`) to capture who changed what and when.
- **Horizontal Scale:** If order volume grows significantly, Supabase's read replicas and connection pooler handle database scaling. Vercel scales Next.js serverless automatically.

---

> **ARCHITECTURE PRINCIPLE:** Keep the system as simple as possible for v1. The monolith + BaaS approach is the right fit for this scope. Complexity should be introduced only when a specific, demonstrable need arises — not in anticipation of hypothetical future requirements.

---

*End of Document*
