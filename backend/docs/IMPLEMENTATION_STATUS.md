# Saru International Backend — Implementation Status

Last updated: 2026-05-11 (procurement redesign)

## Modules

| Area | Status | Notes |
|------|--------|-------|
| Auth + RBAC | Done | Roles include `PROCUREMENT_OFFICER` |
| Dashboard | Done | Tender / Stock / Delivery KPI payload |
| Catalogue (manufacturers, suppliers, products) | Done | Partner + product registration statuses |
| Tenders | Done | Expanded statuses |
| CDR (`/cdr`) | Done | CDR-focused SecurityInstrument API |
| Purchase Orders | Done | CRUD + approve/issue + timeline events |
| Expenses | Done | Categories + approval/paid transitions |
| Letters of Credit | Done | Linked to PO / shipment / supplier |
| Stock transit (`/stock-transit`) | Done | ImportShipment + stock-in-hand list |
| Deliveries | Done | Optional `purchaseOrderId` |
| Reports | Done | Catalog + tender/procurement/inventory endpoints |
| Documents / notifications / audit | Baseline | Retained |
| Legacy invoices/payments/contracts APIs | Retained | Not primary nav; schema kept |

## Demo login

`owner@saru.demo` / `Demo@1234` (also tender, procurement, inventory, accounts, auditor)

## Migration

`packages/database/prisma/migrations/20260511120000_procurement_redesign`
