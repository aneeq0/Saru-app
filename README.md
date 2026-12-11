# Saru International — Procurement System

Procurement, Tender, Supplier & Inventory Management for **Saru International Pvt. Ltd.**

| Package | Path | Stack | Host |
|---|---|---|---|
| **Web Admin Portal** | [`web/`](./web) | React + Vite + TypeScript | **Vercel** |
| **Backend API** | [`backend/`](./backend) | NestJS + PostgreSQL + Prisma + Redis | **Railway** |
| **Mobile Application** | [`mobile/`](./mobile) | React Native + Expo + TypeScript | Expo / stores |

```
Saru-app/
├── backend/          # Railway service root (Dockerfile + railway.toml)
├── web/              # Vercel project root (vercel.json)
├── mobile/
└── docs/deploy/      # Production wiring (CORS, cookies, env)
```

Deploy guides: [`docs/deploy/OVERVIEW.md`](./docs/deploy/OVERVIEW.md) · [Railway](./docs/deploy/RAILWAY.md) · [Vercel](./docs/deploy/VERCEL.md)

## Modules

1. Dashboard (Tender / Stock / Delivery)
2. Manufacturers & Suppliers
3. Products
4. Tenders
5. CDR (Call Deposit Receipt)
6. Purchase Orders
7. Expenses
8. Supplies & Deliveries
9. Stock in Transit (+ Letters of Credit)
10. Stock In-Hand
11. Reports & Analytics
12. Users, Roles, Documents, Notifications, Settings, Audit

Workflow: **Tender → CDR → Award → Purchase Order → Supplier → Shipment / LC → Stock Inward → Stock In-Hand → Delivery → Expenses / Reports**

## Web Admin Portal (Vercel)

```bash
cd web
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173).

| Email | Role | Password |
|---|---|---|
| owner@saru.demo | Owner | Demo@1234 |
| tender@saru.demo | Tender Manager | Demo@1234 |
| procurement@saru.demo | Procurement Officer | Demo@1234 |
| inventory@saru.demo | Inventory Manager | Demo@1234 |
| accounts@saru.demo | Accounts Officer | Demo@1234 |
| auditor@saru.demo | Auditor | Demo@1234 |

## Backend API (Railway)

```bash
cd backend
docker compose up -d postgres redis
pnpm install
pnpm prisma:generate
pnpm prisma:deploy
pnpm prisma:seed
pnpm build:api && pnpm start:api
```

- API: [http://localhost:3000/api](http://localhost:3000/api)
- OpenAPI: [http://localhost:3000/docs](http://localhost:3000/docs)
- Demo: `owner@saru.demo` / `Demo@1234`
- Postgres host port: **5433**

## Mobile Application

Mobile is unchanged in this redesign pass. See [`mobile/README.md`](./mobile/README.md).
