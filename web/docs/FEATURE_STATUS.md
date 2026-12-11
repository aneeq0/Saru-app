# Feature Implementation Status

Procurement, Tender, Supplier & Inventory redesign (web admin).

| Module | Status | Notes |
|---|---|---|
| Auth (login/logout/session) | Implemented | Cookie sessions; demo accounts |
| Permissions & navigation | Implemented | 12-module IA; RBAC `{module}:{action}` |
| Dashboard (Tender / Stock / Delivery) | Implemented | Filters + KPI sections |
| Manufacturers | Implemented | Existing catalogue screens retained |
| Suppliers | Implemented | Status model expanded (pending/approved/suspended/blacklisted) |
| Products | Implemented | Pricing + registration status on schema |
| Tenders | Implemented | Expanded lifecycle statuses |
| CDR | Implemented | New `/cdr` UI + API (Call Deposit Receipt) |
| Purchase Orders | Implemented | List/detail/form + timeline + Nest API |
| Expenses | Implemented | List/detail/form + Nest API |
| Supplies & Deliveries | Implemented | Existing deliveries under new nav label |
| Stock in Transit | Implemented | Import shipments surfaced as transit + LC links |
| Letters of Credit | Implemented | List/detail/form + Nest API |
| Stock In-Hand | Implemented | Stock overview with inward/outward/adjustment tabs |
| Reports | Implemented | Catalog for tender/procurement/inventory/financial |
| Documents / Notifications | Implemented | Retained |
| Users & Roles / Settings / Audit | Implemented | Retained under Analytics & System |

## Demo accounts

Password for all: `Demo@1234`

| Email | Role |
|---|---|
| owner@saru.demo | Owner |
| tender@saru.demo | Tender Manager |
| procurement@saru.demo | Procurement Officer |
| inventory@saru.demo | Inventory Manager |
| accounts@saru.demo | Accounts Officer |
| auditor@saru.demo | Auditor |

## Retired from primary navigation

Imports, Contracts, Invoices, Payments, Receivables, Departments, Challans, Bids, Quality, Analytics (standalone), Tasks, Approvals inbox — folded into the procurement workflow or removed from the shell. Legacy feature folders may still exist for migration compatibility.
