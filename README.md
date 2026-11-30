# Precio PC

A PC build price estimator powered by SoloTodo product data.

Submit a list of components to find matching products and estimate the total cost of your build in Chilean pesos (CLP).

## Features

- Automatic product selection with category-specific matching rules.
- Support for CPUs, GPUs, RAM, motherboards, HDDs, SSDs, cases, power supplies, CPU coolers, and case fans.
- Input validation for component searches and quantities.
- Regular and offer prices, component subtotals, and build totals.
- Incomplete quote detection when components or prices are unavailable.

## Project Status

Monorepo with a functional backend MVP and an Angular frontend scaffold.

The quotation API is implemented; the frontend application is in its initial setup stage. Quote persistence and cross-component compatibility checks are not implemented yet.

## Tech Stack

- **NestJS** — Backend framework
- **Angular** — Frontend framework
- **Tailwind CSS** — Frontend styling
- **TypeScript** — Static typing
- **Zod** — Request validation
- **Decimal.js** — Decimal price calculations

## Project Structure

```text
apps/
├── api/   # NestJS backend
└── web/   # Angular frontend
```

## Quick Start

Each application manages its own dependencies. Run the backend and frontend in separate terminals.

### Backend

Run the following commands from the repository root:

```bash
cd apps/api
npm ci
npm run start:dev
```

The API runs at `http://localhost:3000` by default. Set `PORT` to use a different port.

To build the backend, run from `apps/api`:

```bash
npm run build
```

### Frontend

From the repository root:

```bash
cd apps/web
npm ci
npm start
```

The Angular development server runs at `http://localhost:4200` by default.

To build the frontend, run from `apps/web`:

```bash
npm run build
```
