# InventraNexus — Inventory & Commerce Management System

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Local_Prototype-blue)

## 01. Project Overview

InventraNexus is a full-stack inventory and commerce management application that centralizes product records, supplier operations, inventory movements, shopping carts, order processing and operational reporting in a single interface.

The project demonstrates how an integrated application can transform operational records into actionable inventory visibility, supporting stock monitoring, replenishment decisions and order management.

**Project type:** Full-stack business application and operational reporting prototype.
**Status:** Functional locally; public deployment pending.
**Data:** Synthetic demonstration inventory.

## 02. Business Problem

Businesses managing products across multiple suppliers need reliable answers to everyday operational questions:

- Which products are running low or out of stock?
- How much inventory is currently available?
- Which suppliers are associated with products?
- How do stock receipts, dispatches and customer orders affect availability?
- How can operational records be reviewed and exported for reporting?

Disconnected records and manual tracking can make these questions difficult to answer consistently.

## 03. Business Solution

InventraNexus brings inventory, supplier and commerce workflows together through a React interface, an Express REST API and a MongoDB database. Its dashboard and reports summarize operational records, while stock and order workflows allow users to manage inventory changes.

| Business need | Application capability |
|---|---|
| Inventory visibility | Dashboard, stock levels and availability alerts |
| Product organization | Product and category management |
| Supplier coordination | Supplier records and product associations |
| Stock control | Stock IN, stock OUT and movement history |
| Order processing | Cart, simulated checkout and order management |
| Operational reporting | Inventory and transaction reports, PDF and Excel exports |

## 04. Key Features

- **Executive dashboard:** Inventory KPIs, stock alerts and movement visualizations.
- **Product management:** Create, view, update and delete product records.
- **Supplier management:** Maintain supplier records and view supplier details.
- **Stock management:** Record incoming and outgoing stock and review transaction history.
- **Shopping cart:** Manage products and quantities before checkout.
- **Simulated checkout:** Demonstrate Cash, Card and UPI payment options without processing real payments.
- **Order management:** Review orders, cancel orders and restore associated stock in the tested cancellation workflow.
- **Business reporting:** Review operational metrics and export PDF and Excel reports.
- **Currency display:** Switch between USD and INR using a fixed demonstration exchange rate of 1 USD = 90.96 INR. Stored prices remain in USD.
- **User interface:** Responsive layouts, light and dark themes, animated components and prototype login.

## 05. Application Screenshots

Updated application screenshots will be added to `docs/screenshots/` following final visual verification.

## 06. System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios HTTP Client]
    B --> C[Express REST API]
    C --> D[Product and Supplier Routes]
    C --> E[Stock Routes]
    C --> F[Cart and Order Routes]
    C --> G[Reporting Routes]
    D --> H[Mongoose Models]
    E --> H
    F --> H
    G --> H
    H --> I[(MongoDB)]
    G --> J[PDF and Excel Exports]
```

The frontend runs on port 3000 and communicates with the backend on port 5000. The backend establishes a MongoDB connection before accepting requests. Mongoose provides the database modeling layer.

## 07. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, React Router 6, Axios |
| UI and styling | Tailwind CSS 3, Lucide React, Framer Motion, React CountUp |
| Visualization | Recharts 2 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Reporting | PDFKit, ExcelJS |
| Configuration | dotenv, CORS |
| Development | npm, Nodemon, React Scripts, Git |

## 08. Business Workflows

**Inventory:** Maintain product and supplier records → record stock receipts or dispatches → review stock levels and movement history → identify products requiring attention.

**Commerce:** Add products to cart → review quantities → complete simulated checkout → review order history → cancel an eligible order and restore stock.

**Reporting:** Review operational dashboard → inspect inventory and transaction reports → export records for further review.

## 09. Demonstration Dataset

The following figures describe the verified local demonstration baseline, not real business performance or guaranteed values for every installation.

| Metric | Verified baseline |
|---|---:|
| Products | 20 |
| Suppliers | 5 |
| Available stock units | 828 |
| Stock alerts (quantity 5 or below) | 6 |
| Recorded stock transactions | 40 |
| Recorded stock IN units | 800 |
| Recorded stock OUT units | 520 |
| Orders | 0 |
| Cart items | 0 |

| Inventory status | Quantity rule | Products |
|---|---|---:|
| In stock | Greater than 20 | 12 |
| Low | 6–20 | 2 |
| Critical | 1–5 | 4 |
| Out of stock | 0 | 2 |

Historical stock movements do not represent a complete opening-balance reconciliation. The optional seed script creates synthetic records for demonstration and is not a production migration tool.

## 10. Repository Structure

The following is a simplified view of the main application paths, not an exhaustive file listing.

```text
inventranexus/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── theme/
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
├── docs/
│   └── screenshots/
├── scripts/
│   └── seed_demo_inventory.ps1
├── .gitignore
└── README.md
```

The active backend entry point is `backend/server.js`. The frontend entry point is `frontend/src/index.js`, which loads `App.js`. Some legacy application files are retained pending further dependency review.

## 11. Local Installation & Setup

### Prerequisites

- Git
- Node.js and npm (tested locally with Node.js v24.23.0 and npm 11.21.3)
- A running local MongoDB instance or a MongoDB Atlas connection
- PowerShell for the Windows commands below

### Clone the repository

```powershell
git clone https://github.com/kunalsadhudata/inventranexus.git
cd inventranexus
```

### Configure and start the backend

```powershell
cd backend
npm.cmd ci
Copy-Item .env.example .env
```

For a new installation, configure `backend/.env` with your own database connection. Do not overwrite an existing environment file containing working settings.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/inventranexus
PORT=5000
NODE_ENV=development
```

The example URI assumes a running local MongoDB server. For Atlas, replace it with your own private connection string. Never commit the real `.env` file.

```powershell
npm.cmd start
```

Backend: http://localhost:5000

### Start the frontend

Open a second terminal in the cloned repository root:

```powershell
cd frontend
npm.cmd ci
npm.cmd start
```

Frontend: http://localhost:3000

The current API base URL and CORS origin are configured for these local ports. The application opens on the prototype login page. Review `frontend/src/pages/Login.jsx` for the local demonstration login behavior.

### Optional demonstration data

With both services running and a dedicated, empty demonstration database connected, open PowerShell in the repository root:

```powershell
.\scripts\seed_demo_inventory.ps1
```

The script creates suppliers, products and stock movements. It refuses to run if products, suppliers or stock transactions already exist. It is not transactional and may leave partial records if interrupted. Do not run it against a production or shared database. Seeded movement totals may differ from the previously verified local baseline.

### Production frontend build

From the repository root:

```powershell
cd frontend
npm.cmd run build
```

## 12. API Overview

Base URL: `http://localhost:5000/api`

| Route prefix | Responsibility |
|---|---|
| `/api/products` | Product records |
| `/api/suppliers` | Supplier records |
| `/api/stock` | Stock movements and history |
| `/api/cart` | Shopping cart |
| `/api/orders` | Order processing and management |
| `/api/reports` | Operational reports and metrics |

Verified read endpoints include `GET /api/products`, `GET /api/suppliers`, `GET /api/stock/history`, `GET /api/cart` and `GET /api/orders`.

## 13. Functional Testing & Validation

| Validation | Observed result |
|---|---|
| Frontend production build | Successful |
| Backend GET health checks after cleanup | 5/5 returned HTTP 200 |
| Demonstration inventory baseline | 9/9 checks matched |
| Checkout and stock deduction | Tested successfully |
| Order cancellation and stock restoration | Tested successfully |
| Environment file exclusion | Verified |
| Preliminary credential pattern scans | No matches detected |

A controlled checkout and cancellation test verified a stock change from 3 to 2 and back to 3 units. Temporary test records were subsequently cleaned up. These are local functional checks, not a comprehensive automated test suite or security audit.

## 14. Current Limitations

- Login uses localStorage-based prototype access control, not production-grade authentication or authorization.
- Payment options are simulated; no real payment gateway is connected.
- Multi-user isolation, concurrent stock updates and transaction atomicity have not been comprehensively verified.
- The USD/INR conversion uses a fixed demonstration rate, not live foreign exchange data.
- Demonstration data is synthetic and does not establish measured commercial outcomes.
- API configuration currently targets localhost; public deployment is pending.
- Production security, scalability and automated test coverage require further work.

## 15. Future Enhancements

- Server-side authentication and role-based access control.
- Transaction-safe inventory and order operations.
- Automated integration and end-to-end testing.
- Environment-based frontend API configuration and production CORS settings.
- Public deployment, monitoring and improved operational reporting.

## 16. Author

**Kunal Sadhu**
GitHub: [kunalsadhudata](https://github.com/kunalsadhudata)

---

*Built as a portfolio project demonstrating full-stack application development, inventory workflows and operational business reporting.*