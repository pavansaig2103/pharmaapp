# PharmaFlow AI

PharmaFlow AI is a premium full-stack pharmaceutical inventory and expiry alert system for pharmacies and pharmaceutical distribution businesses.

## Problem Statement

Pharmacies and distributors lose money when medicine batches expire unnoticed, critical stock runs out, or damaged stock is not tracked properly. Manual spreadsheets make it difficult to identify expiry risk, reorder urgency, supplier exposure, and inventory value in real time.

## Solution Overview

PharmaFlow AI provides a modern medical SaaS dashboard for batch-level stock control. Admins can add medicine batches, monitor expiry windows, detect low stock, record damaged or expired stock loss, and review category, supplier, and expiry analytics.

## Features

- JWT-based admin login
- Premium pharmaceutical dashboard UI
- Medicine batch CRUD with SQLite database
- Expiry status logic: expired, critical, warning, moderate, safe
- Stock status logic: critical, low, healthy
- Inventory value calculation
- Expiry alerts grouped by 30, 60, and 90 day windows
- Low stock and critical stock alerts with suggested reorder quantity
- Damaged/expired stock loss tracking
- Analytics charts for category, supplier, stock value, and expiry risk
- Responsive React + Tailwind frontend
- Vercel-ready demo API

## Tech Stack

Frontend:

- React + Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React
- Framer Motion

Backend:

- Node.js
- Express.js
- SQLite
- JWT authentication
- bcrypt
- REST APIs

## Project Structure

```text
pharmaflow-ai/
  api/             Vercel serverless demo API
  client/          React + Vite frontend
  server/          Express + SQLite backend
  README.md
  package.json
  vercel.json
```

## Demo Login

```text
email: admin@pharmaflow.com
password: admin123
```

## Setup Instructions

Install dependencies:

```bash
npm run install:all
```

Start backend:

```bash
npm run server
```

Start frontend in another terminal:

```bash
npm run client
```

Open:

```text
http://localhost:5173
```

The API runs locally on:

```text
http://localhost:5000
```

## API Routes

Auth:

- `POST /api/auth/login`
- `GET /api/auth/me`

Medicines:

- `GET /api/medicines`
- `GET /api/medicines/:id`
- `POST /api/medicines`
- `PUT /api/medicines/:id`
- `DELETE /api/medicines/:id`

Alerts:

- `GET /api/alerts/expiry`
- `GET /api/alerts/low-stock`

Damaged Stock:

- `GET /api/damaged-stock`
- `POST /api/damaged-stock`

Stats:

- `GET /api/stats/dashboard`
- `GET /api/stats/analytics`

## Screenshots

Add screenshots after deployment:

- Login Page
- Dashboard
- Inventory
- Expiry Alerts
- Low Stock Alerts
- Damaged Stock
- Analytics

## Deployment

This repo includes `vercel.json` and `api/index.js` for one-click Vercel deployment.

### Deploy from the Vercel Dashboard

1. Push the latest code to GitHub.
2. Open Vercel and choose **Add New Project**.
3. Import `pavansaig2103/pharmaapp`.
4. Keep the root directory as the repository root.
5. Use these settings:

```text
Framework Preset: Vite
Install Command: npm install --prefix client
Build Command: npm --prefix client run build
Output Directory: client/dist
```

6. Click **Deploy**.

The frontend build output is `client/dist`, and `/api/*` routes are served by the Vercel serverless API.

Optional environment variable:

```text
JWT_SECRET=replace-with-a-secure-secret
```

### Deploy from the CLI

```bash
npm run vercel:preview
```

For production:

```bash
npm run vercel:prod
```

Note: The Vercel API uses in-memory demo data for reliable prototype deployment. The local backend uses Express + SQLite for development.

## Future Improvements

- Persistent hosted database such as PostgreSQL or Turso
- Purchase order generation
- Supplier contact workflow
- Barcode scanning
- Role-based permissions
- Email/SMS expiry reminders
- CSV import/export
- Audit logs for disposal and returns
