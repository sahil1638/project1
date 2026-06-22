# Product Requirements Document
## Label B2B Platform

**Version:** 1.0
**Tech Stack:** Next.js · Supabase · Vercel
**Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [Target Users & Personas](#4-target-users--personas)
5. [Functional Requirements](#5-functional-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [User Stories](#7-user-stories)
8. [Assumptions & Constraints](#8-assumptions--constraints)
9. [Out of Scope](#9-out-of-scope)

---

## 1. Executive Summary

The Label B2B Platform is a web-based business-to-business ordering system built for a label manufacturing company. It provides a centralized digital platform where customers can register, browse a label product catalog, and place both standard and custom orders online — while the company's internal team manages the full operational lifecycle from a single Admin Panel.

The system replaces manual or fragmented order management processes with a structured digital workflow, giving the company real-time visibility into orders, customer accounts, product inventory, and operational status. It is built on Next.js (frontend), Supabase (backend and authentication), and deployed on Vercel.

The platform serves three types of users — Admins, Salespersons, and Customers — each with a tailored experience appropriate to their role.

---

## 2. Problem Statement

### Business Problem
Label manufacturing companies typically manage B2B sales through phone calls, emails, or in-person communication, resulting in fragmented order records, inconsistent follow-ups, and no centralized view of customer or order data. This creates operational inefficiencies and a poor customer experience.

### User Problems

**Customers** have no self-service channel to browse available label products, check specifications, or place orders at their convenience. Every interaction requires manual coordination with the sales team.

**Admins and Salespersons** lack a unified system to track customer registrations, manage product catalogs, maintain stock records, and monitor order progress through fulfillment. This results in lost orders, delayed responses, and manual reconciliation overhead.

**Management** has no consolidated reporting on orders, products, or customer activity, making data-driven decisions difficult.

### Core Gap Being Addressed
There is no single platform that connects customer order placement with internal order management, product catalog control, stock visibility, and customer account management in one place.

---

## 3. Goals & Success Metrics

### Product Goals

- Provide a self-service ordering portal for B2B customers.
- Centralize product, stock, customer, and order management for the internal team.
- Enable end-to-end order lifecycle tracking from placement to delivery.
- Support both fixed product orders and custom specification requests through the same workflow.
- Deliver in-system notifications to keep all parties informed of order progress.

### Success Metrics (KPIs)

| Metric | Description |
|---|---|
| Customer Registration Rate | Number of customers who successfully register and get approved per month |
| Order Placement Rate | Number of orders placed per week via the platform |
| Order Approval Turnaround | Average time from order placement to admin approval |
| Order Fulfillment Cycle Time | Average time from approval to delivered status |
| Custom Order Volume | Ratio of custom orders to fixed product orders |
| Admin Action Rate | Frequency of order status updates by admin/salesperson users |
| Notification Delivery | Percentage of status change events that trigger a notification |
| Report Export Usage | Number of CSV report exports per month |
| Platform Uptime | System availability (target: 99.5%+) |

---

## 4. Target Users & Personas

### Primary Users

#### Persona 1 — The B2B Customer (Procurement Manager)
- **Who they are:** A buyer at a manufacturing or retail company that requires custom-printed labels in bulk.
- **Goals:** Browse available label products, place orders for specific quantities (in boxes), track order status, and submit custom specification requests when standard products don't fit.
- **Pain points:** Currently relies on phone/email to place orders; has no visibility into order progress after submission.
- **Access:** Customer Panel only.
- **Key actions:** Register, browse products, add to cart, place fixed or custom orders, view order history and status.

#### Persona 2 — The Admin
- **Who they are:** An internal company user with full operational control.
- **Goals:** Manage internal users, maintain the product catalog and master data, approve customer registrations, approve and update orders, monitor stock, and generate reports.
- **Pain points:** Currently manages everything manually across spreadsheets or email.
- **Access:** Full Admin Panel access across all modules.
- **Key actions:** Add/edit products, manage stock, approve customers, update order statuses, manage salesperson accounts, generate and export reports.

#### Persona 3 — The Salesperson
- **Who they are:** An internal company user who handles customer relationships and order processing.
- **Goals:** Monitor and manage orders, update order statuses, view customer accounts and products, view stock availability.
- **Pain points:** No centralized system to track which orders are at which stage.
- **Access:** Admin Panel access to all modules except User Management.
- **Key actions:** View and update orders, view customers, browse products and stock.

### Secondary Users
- **Prospective Customers:** Visitors who fill out the registration form and await admin approval before gaining access.

---

## 5. Functional Requirements

Requirements are classified using MoSCoW prioritization: **Must** (critical for launch), **Should** (high value, include if possible), **Could** (nice to have), **Won't** (explicitly excluded).

---

### 5.1 Authentication

| ID | Requirement | Priority |
|---|---|---|
| AUTH-01 | A single login page must serve all user types (Admin, Salesperson, Customer) | Must |
| AUTH-02 | After successful login, users must be redirected to their respective panel based on user type | Must |
| AUTH-03 | Customer self-registration must collect: Mobile Number, Name, Company Name, GST Number, Email Address, Password — all mandatory | Must |
| AUTH-04 | Self-registered customers must be created with status = Request and must not be able to log in until approved | Must |
| AUTH-05 | Admin and Salesperson accounts must only be created from the Admin Panel | Must |
| AUTH-06 | Admin-created accounts (including customers) must be immediately active | Must |
| AUTH-07 | Password reset functionality for customers | Should |

---

### 5.2 Admin Panel — User Management

| ID | Requirement | Priority |
|---|---|---|
| USR-01 | Admins must be able to create new Admin and Salesperson users | Must |
| USR-02 | Admins must be able to edit existing internal user details | Must |
| USR-03 | Admins must be able to enable or disable internal user accounts | Must |
| USR-04 | Salespersons must not have access to the User Management module | Must |
| USR-05 | Internal users created from this module must be immediately active | Must |

---

### 5.3 Admin Panel — Masters

| ID | Requirement | Priority |
|---|---|---|
| MST-01 | Admins must be able to add, edit, and delete Paper Types | Must |
| MST-02 | Admins must be able to add, edit, and delete Paper Colors | Must |
| MST-03 | Admins must be able to add, edit, and delete Core Sizes | Must |
| MST-04 | Admins must be able to add, edit, and delete Label Sizes | Must |
| MST-05 | Winding Type must support two fixed options: In and Out | Must |

---

### 5.4 Admin Panel — Products

| ID | Requirement | Priority |
|---|---|---|
| PRD-01 | Admins must be able to add products with the following properties: Material, Label Size, UPS, Core Size, Winding Type, Number of Rolls per Box, Number of Labels per Roll | Must |
| PRD-02 | Admins must be able to edit existing products | Must |
| PRD-03 | Admins must be able to delete products | Must |
| PRD-04 | Admins must be able to view the full product list | Must |
| PRD-05 | Product properties must be drawn from master data (Label Size, Core Size, Winding Type) | Must |

---

### 5.5 Admin Panel — Stock Management

| ID | Requirement | Priority |
|---|---|---|
| STK-01 | Stock must be maintained per product in Roll Count units | Must |
| STK-02 | Available box quantity must be derivable from Roll Count ÷ Number of Rolls per Box | Must |
| STK-03 | Admins and Salespersons must be able to view current stock quantities | Must |
| STK-04 | Admins must be able to update stock quantities | Must |
| STK-05 | Stock information must never be visible to customers | Must |
| STK-06 | Customer orders must not be blocked or restricted by available stock | Must |

---

### 5.6 Admin Panel — Customer Management

| ID | Requirement | Priority |
|---|---|---|
| CUS-01 | Admins must be able to view the full list of customers | Must |
| CUS-02 | Admins must be able to view and action pending registration requests | Must |
| CUS-03 | Admins must be able to manually add new customers (immediately active) | Must |
| CUS-04 | Admins must be able to enable or disable a customer's login access | Must |
| CUS-05 | Customer records must include: Mobile Number, Name, Company Name, GST Number, Email Address | Must |
| CUS-06 | Customer status must support two states: Request and Approved | Must |

---

### 5.7 Admin Panel — Order Management

| ID | Requirement | Priority |
|---|---|---|
| ORD-01 | Admins and Salespersons must be able to view all orders (both Fixed and Custom) | Must |
| ORD-02 | Admins and Salespersons must be able to view full order details | Must |
| ORD-03 | Admins must be able to approve orders | Must |
| ORD-04 | Admins and Salespersons must be able to update order status through the lifecycle | Must |
| ORD-05 | The order status lifecycle must be: Draft → Placed → Pending for Approval → Approved → Processing → Dispatched → Delivered | Must |
| ORD-06 | Admins must be able to cancel an order at any stage | Must |
| ORD-07 | Custom orders must follow the same lifecycle and management workflow as fixed product orders | Must |
| ORD-08 | Status changes must trigger in-system notifications to the relevant customer | Must |

---

### 5.8 Admin Panel — Reports

| ID | Requirement | Priority |
|---|---|---|
| RPT-01 | System must provide an Order Report | Must |
| RPT-02 | System must provide a Product Report | Must |
| RPT-03 | System must provide a Customer Report | Must |
| RPT-04 | All reports must be exportable in CSV format | Must |
| RPT-05 | Order Report must support filters: date range, order status, order type (Fixed/Custom) | Must |
| RPT-06 | Product Report must support filters: product name/material, label size | Should |
| RPT-07 | Customer Report must support filters: customer status, registration date range | Should |

---

### 5.9 Notifications

| ID | Requirement | Priority |
|---|---|---|
| NTF-01 | Customers must receive a notification when their registration request is approved | Must |
| NTF-02 | Customers must receive a notification when their order status changes | Must |
| NTF-03 | Admins must receive a notification when a new customer registration request is submitted | Should |
| NTF-04 | Admins must receive a notification when a new order is placed | Should |
| NTF-05 | Notifications must be visible within the platform (in-app) | Must |
| NTF-06 | Email notifications as a secondary delivery channel | Could |

---

### 5.10 Customer Panel — Profile

| ID | Requirement | Priority |
|---|---|---|
| PRF-01 | Customers must be able to view their profile information: Mobile Number, Name, Company Name, GST Number, Email Address | Must |
| PRF-02 | Customers must not be able to edit their profile from the Customer Panel | Must |

---

### 5.11 Customer Panel — Products

| ID | Requirement | Priority |
|---|---|---|
| CPR-01 | Customers must be able to browse the full product listing | Must |
| CPR-02 | Customers must be able to view individual product details: Material, Label Size, UPS, Core Size, Winding Type, Rolls per Box, Labels per Roll | Must |
| CPR-03 | Customers must be able to add a product to their cart | Must |
| CPR-04 | Stock availability must never be displayed to customers on the product listing or detail page | Must |

---

### 5.12 Customer Panel — Cart

| ID | Requirement | Priority |
|---|---|---|
| CRT-01 | Customers must be able to view all items in their cart | Must |
| CRT-02 | Customers must be able to update the quantity (Number of Boxes Required) per cart item | Must |
| CRT-03 | Customers must be able to remove items from their cart | Must |
| CRT-04 | Customers must be able to place an order from the cart | Must |
| CRT-05 | Number of Boxes Required must be entered by the customer with no stock restriction | Must |
| CRT-06 | Placing an order from the cart must set order status to Placed | Must |

---

### 5.13 Customer Panel — Custom Order Form

| ID | Requirement | Priority |
|---|---|---|
| COR-01 | Customers must be able to submit a custom order with: Material, Label Size, Core Size, Winding Type, Number of Labels per Roll, Number of Rolls per Box, Number of Boxes Required, Additional Notes | Must |
| COR-02 | Submitting a custom order must set order status to Placed | Must |
| COR-03 | Custom orders must follow the same approval and fulfillment lifecycle as fixed orders | Must |

---

### 5.14 Customer Panel — Orders

| ID | Requirement | Priority |
|---|---|---|
| COR-04 | Customers must be able to view their order list | Must |
| COR-05 | Customers must be able to view the details of each order | Must |
| COR-06 | Customers must be able to view the full status history of each order | Must |

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Page load time must be under 3 seconds on a standard broadband connection.
- Admin and Customer panels must support concurrent users without degradation.
- CSV report generation must complete within 10 seconds for typical data volumes.

### 6.2 Scalability
- The system must support growth in product catalog size, customer accounts, and order volume without architectural changes.
- Supabase's managed Postgres must be the data layer; all queries must be optimized with appropriate indexes.

### 6.3 Reliability & Availability
- Target uptime: 99.5% or higher.
- Vercel's edge infrastructure handles deployment reliability and CDN caching for static assets.
- Supabase manages database backups; daily automated backups are expected.

### 6.4 Security
- All authentication must be handled by Supabase Auth with secure session management.
- Row-Level Security (RLS) policies must be implemented in Supabase to enforce data access boundaries between customers, salespersons, and admins.
- Customer data (GST number, contact details) must never be exposed across customer accounts.
- Stock data must be restricted to internal users at the database policy level, not just the UI.
- HTTPS must be enforced across all routes.

### 6.5 Usability
- The system must be usable on modern desktop browsers (Chrome, Firefox, Edge, Safari).
- The Admin Panel should be optimized for desktop use.
- The Customer Panel should be responsive and usable on mobile browsers.

### 6.6 Maintainability
- Codebase must follow Next.js App Router conventions for clear route-based organization.
- Supabase schema must be version-controlled using migrations.
- Role-based access control must be centralized and not scattered across individual components.

### 6.7 Compliance
- GST Number collection implies Indian business context; the system must ensure customer data is handled in accordance with applicable data protection expectations.
- No payment data is collected or stored; the system is order-management only.

---

## 7. User Stories

### Authentication

- As a customer, I want to register with my company details so that I can gain access to the platform after admin approval.
- As any user, I want to log in through a single login page so that I am redirected to the correct panel based on my role.
- As an admin, I want newly registered customers to enter a pending state so that I can review and approve them before they can access the platform.

### Admin — Users

- As an admin, I want to create and manage internal user accounts so that I can control who has access to the Admin Panel.
- As an admin, I want to disable a salesperson's account so that they can no longer access the system if they leave the organization.

### Admin — Masters & Products

- As an admin, I want to manage paper types, colors, core sizes, and label sizes so that product configurations are based on consistent master data.
- As an admin, I want to add, edit, and delete products from the catalog so that customers always see current, accurate product options.

### Admin — Stock

- As an admin, I want to update stock quantities in roll count so that I can maintain an internal record of available inventory.
- As a salesperson, I want to view current stock levels so that I can understand product availability when managing orders.

### Admin — Customers

- As an admin, I want to view all pending customer registrations so that I can approve or ignore them promptly.
- As an admin, I want to manually create customer accounts so that customers who contact us directly can be onboarded immediately.
- As an admin, I want to disable a customer's login so that I can suspend access if needed.

### Admin — Orders

- As an admin, I want to view all incoming orders so that I can review and approve them before processing begins.
- As an admin or salesperson, I want to update the status of an order so that the customer is kept informed at every stage.
- As an admin, I want to cancel an order at any stage so that I can handle exceptions and errors in the fulfillment process.

### Admin — Reports

- As an admin, I want to view and export an order report filtered by date, status, and type so that I can track business performance.
- As an admin, I want to export customer reports so that I can analyze registration and account activity.

### Notifications

- As a customer, I want to receive a notification when my registration is approved so that I know I can now log in and place orders.
- As a customer, I want to receive a notification whenever my order status changes so that I can track my order without needing to contact anyone.
- As an admin, I want to be notified when a new customer registers so that I can review and approve them quickly.
- As an admin, I want to be notified when a new order is placed so that I can begin the approval process.

### Customer — Products & Cart

- As a customer, I want to browse the product catalog and view product details so that I can identify the labels that match my requirements.
- As a customer, I want to add products to my cart and specify the number of boxes I need so that I can place an order reflecting my actual requirements.
- As a customer, I want to remove or update items in my cart before placing the order so that I can correct any mistakes.

### Customer — Orders

- As a customer, I want to place an order from my cart so that I can formally request the label products I need.
- As a customer, I want to submit a custom order form so that I can request labels with specifications that don't match existing products.
- As a customer, I want to view my order history and the status history of each order so that I always know where my order stands.

---

## 8. Assumptions & Constraints

### Assumptions

- All users access the platform via a modern web browser; no native mobile app is required.
- The company operates within India; GST Number is a required field for customer identification.
- Order quantities are expressed in boxes; the relationship between boxes, rolls, and labels is always derivable from product data.
- Pricing and payment are handled outside the platform; this system manages ordering and fulfillment status only.
- The admin team will manually update order statuses as orders progress through fulfillment.
- Customers understand that placing an order does not guarantee immediate fulfillment; an approval step is required.
- Internet connectivity is assumed for all users at the time of use.
- Supabase's free or paid tier will be selected based on expected data and connection volume.

### Constraints

- The platform must be built entirely on the defined tech stack: Next.js, Supabase, and Vercel.
- No third-party e-commerce or ERP integration is in scope.
- The system must support multi-role access from a single codebase, controlled through Supabase RLS and Next.js middleware.
- Salespersons have the same access as Admins except they cannot access the User Management module.
- Customer profile editing is not permitted from the Customer Panel.
- Report export format is exclusively CSV; no PDF or Excel export is required.

---

## 9. Out of Scope

The following are explicitly excluded from this version of the platform:

- **Pricing and invoicing** — no product pricing, quote generation, invoice creation, or billing functionality.
- **Payment processing** — no payment gateway, online payment, or transaction tracking.
- **Customer profile editing** — customers cannot edit their own profile details; changes must go through admin.
- **Stock visibility for customers** — stock levels are strictly internal.
- **Order quantity restrictions** — customers can order any quantity regardless of stock.
- **Native mobile application** — iOS or Android apps are not in scope; the web app should be responsive.
- **Third-party integrations** — no ERP, CRM, accounting software, or logistics API integrations.
- **Multi-language support** — the platform is English-only.
- **Customer-facing order cancellation** — customers cannot cancel their own orders; only admins can cancel.
- **Draft order saving for customers** — the Draft status exists internally but customers do not manage draft state.
- **Bulk product import** — no CSV/spreadsheet-based product upload; products are added individually.
- **User audit logs** — no activity logging or audit trail for admin actions in this version.

---

*End of Document*
