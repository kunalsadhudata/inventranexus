# Inventra Nexus
### AI-Enabled Smart Inventory & Integrated Commerce System

<p align="center">
  <strong>A MERN-stack inventory and commerce management platform with live stock operations, supplier management, customer orders, reporting, and demand analysis.</strong>
</p>

<p align="center">
  <a href="https://inventranexus.vercel.app/">Live Application</a> ·
  <a href="https://github.com/kunalsadhudata/inventranexus">GitHub Repository</a>
</p>

---

## Overview

Inventra Nexus is a full-stack web application designed to centralize inventory and commerce operations. It helps users manage products and suppliers, record stock movements, prepare customer orders, monitor inventory health, and review operational reports from one interface.

The application uses a React frontend, an Express/Node.js backend, and MongoDB for persistent data storage.

## Application Preview

The deployed application is available at:

**https://inventranexus.vercel.app/**

Add current screenshots to `docs/screenshots/` and embed them here when the final screenshot set is ready. Suggested screenshots:

- `dashboard.png` — Dashboard overview
- `products.png` — Product management
- `suppliers.png` — Supplier management
- `stock-management.png` — Stock movement
- `shopping-cart.png` — Shopping cart
- `customer-orders.png` — Customer orders
- `forecasting.png` — Forecasting and analytics
- `reports.png` — Reports and analytics

## Main Features

| Module | Capabilities |
|---|---|
| Dashboard | Inventory and business overview, KPI cards, charts, stock alerts, and order actions |
| Product Management | Create, view, update, and delete product records; monitor price and quantity |
| Stock Management | Record stock IN/OUT movements and review stock transaction history |
| Supplier Management | Maintain supplier records and view supplier-linked products |
| Shopping Cart | Add available products to a cart and review quantities and totals before checkout |
| Customer Orders | Review customer order records and order status |
| Demand Forecasting | Analyse recorded stock OUT history, view product-level demand baselines, and review reorder suggestions |
| Reports & Analytics | Inventory and operational analytics with PDF and Excel exports |
| Notifications | View application and inventory-related alerts |
| Settings | Configure available appearance and currency preferences |

> **Forecasting note:** The current forecasting view uses recorded stock OUT transactions as a historical demand proxy and a recent-period baseline. It should not be described as a trained machine-learning model unless a separately trained and validated model is added.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| UI animation | Framer Motion |
| API communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Report generation | ExcelJS, PDFKit |
| Configuration | dotenv |
| Version control | Git, GitHub |
| Frontend hosting | Vercel |
| Backend hosting | Render (configure the current service URL in the deployment environment) |

## Architecture

```text
                   USER
                    |
                    v
             REACT FRONTEND
                    |
               AXIOS / REST
                    |
                    v
             NODE.JS + EXPRESS
                    |
                    v
                MONGODB
                    |
                    v
        BUSINESS LOGIC / AGGREGATION
                    |
                    v
       DASHBOARD, INVENTORY, REPORTS
          AND DEMAND ANALYSIS
```

## Repository Structure

```text
inventranexus/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── architecture.md
│   └── technical_documentation.md
├── .gitignore
└── README.md
```

*The tree above is a high-level guide. Check the repository for the exact current file list.*

## Run Locally

### Prerequisites

- Node.js and npm
- A MongoDB Atlas connection string or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/kunalsadhudata/inventranexus.git
cd inventranexus
```

### 2. Configure and start the backend

```bash
cd backend
npm install
```

Create `backend/.env` using the following template. Use your own credentials; never commit this file.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm start
```

The local API is expected at `http://localhost:5000` when configured with the default port.

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

The React development server normally opens at `http://localhost:3000`.

### 4. Verify

Keep both backend and frontend running. Open `http://localhost:3000` and verify that the API base URL and environment configuration point to your local backend.

## Environment and Security

- Keep `.env` files out of Git.
- Never publish MongoDB credentials, API keys, access tokens, private keys, or personal data.
- Commit only placeholder values in `.env.example`.
- Restrict production CORS to the actual frontend origin(s).
- Use separate development and production environment variables.

## Exports

The application includes reporting exports for PDF and Excel. The forecasting page currently provides a downloadable CSV report. Export availability depends on the configured backend and frontend environment.

## Deployment

- Frontend: https://inventranexus.vercel.app/
- Backend: configure the active Render service URL in the frontend API configuration and deployment environment.

Before a production release, verify the deployed API URL, CORS origin, MongoDB connection, environment variables, and the main user workflows.

## Testing Checklist

- [ ] Login and logout
- [ ] Dashboard loads live API data
- [ ] Product create, update, and delete
- [ ] Supplier create, update, and detail view
- [ ] Stock IN and OUT transactions
- [ ] Cart and checkout flow
- [ ] Customer order listing and status
- [ ] Forecasting API and page
- [ ] Forecast CSV export
- [ ] Reports PDF and Excel export
- [ ] Light and dark appearance
- [ ] Production frontend-to-backend API connection

## Project Information

- **Project:** Inventra Nexus — AI-Enabled Smart Inventory & Integrated Commerce System
- **Project type:** Final-year B.Sc. Information Technology project
- **Primary stack:** MERN
- **Developer:** Kunal Sadhu

## Future Scope

- Train and validate a dedicated demand forecasting model using a suitable historical dataset.
- Add forecast accuracy evaluation and explainable model metrics.
- Expand role-based access controls.
- Add automated purchase-order workflows.
- Improve audit logs, monitoring, and production security.

---

**Inventra Nexus — Smarter Inventory. Better Decisions.**
