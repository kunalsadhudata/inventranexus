# InventraNexus | AI-Enabled Smart Inventory & Integrated Commerce System

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Charts-Recharts-8884D8)
![Status](https://img.shields.io/badge/Status-Working_Demo-brightgreen)

**InventraNexus** is a full-stack inventory and commerce management application that brings product management, supplier operations, stock movements, customer orders, business reporting and inventory-demand insights into one dashboard.

**Live application:** [https://inventranexus.vercel.app](https://inventranexus.vercel.app)  
**Source code:** [GitHub Repository](https://github.com/kunalsadhudata/inventranexus)

> This is an educational portfolio project with a working demonstration. Demonstration data and forecasting outputs should not be interpreted as real-world business guarantees.

---

## 01. Project Overview

| Item | Details |
|---|---|
| Project | InventraNexus |
| Full title | AI-Enabled Smart Inventory & Integrated Commerce System |
| Project type | Full-stack web application |
| Frontend | React |
| Backend | Node.js and Express |
| Database | MongoDB with Mongoose |
| Deployment | Vercel frontend; backend service hosted separately |
| Main purpose | Inventory visibility, stock control, commerce workflows and operational insights |

## 02. Business Problem

Businesses that manage products, suppliers, stock and customer orders need reliable operational information. When these activities are tracked separately, it becomes harder to identify low-stock products, review stock movements, coordinate suppliers and understand demand.

InventraNexus combines these workflows in one application and presents operational information through dashboards, reports and demand analysis.

## 03. Solution & Core Modules

| Module | Main capabilities |
|---|---|
| Dashboard | Inventory KPIs, stock alerts, charts and operational summaries |
| Products | Product records, categories, pricing and quantity management |
| Stock Management | Stock IN, stock OUT and movement history |
| Suppliers | Supplier records, supplier details and product associations |
| Shopping Cart | Cart items and quantity management |
| Customer Orders | Simulated checkout, order history and order management |
| AI Forecasting & Analytics | Historical dispatch analysis, demand baseline and reorder recommendations |
| Reports | Operational reports with PDF and Excel export |
| Settings | Application preferences and light/dark theme controls |

## 04. AI Forecasting & Demand Analytics

The Forecasting module analyses actual stock OUT transactions stored in MongoDB.

**Current baseline methodology**
1. Retrieve product records and stock OUT transaction history.
2. Aggregate dispatched quantities over the most recent 30-day period.
3. Compare the latest 30-day demand with the preceding 30-day period where history exists.
4. Use the latest 30-day demand as a simple baseline for the next 30 days.
5. Compare available stock with the baseline demand to identify potential reorder requirements.

**Forecasting outputs**
- Total products analysed and total dispatched demand.
- Product-level recent demand and average daily demand.
- Demand classification (Low, Medium and High).
- Estimated change compared with the previous 30-day period when prior history is available.
- Stock-versus-demand reorder recommendations.
- Demand charts, distribution and CSV report export.

**Important methodology note:** This is a historical demand baseline, not a trained machine-learning model. Stock OUT transactions are treated as dispatch demand; if an OUT transaction represents another type of stock removal, it can affect the estimate. Demand classifications use application thresholds and are intended for demonstration and decision support.

## 05. Application Preview

The live application is available here:

**[Open InventraNexus](https://inventranexus.vercel.app)**

Screenshots can be maintained in `docs/screenshots/`. Only verified, current application screenshots should be added to this section.

## 06. System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[React Router and UI Components]
    C --> D[Axios API Client]
    D --> E[Express REST API]
    E --> F[Product and Supplier Routes]
    E --> G[Stock and Transaction Routes]
    E --> H[Cart and Order Routes]
    E --> I[Reports and Forecast Routes]
    F --> J[Mongoose Models]
    G --> J
    H --> J
    I --> J
    J --> K[(MongoDB)]
    I --> L[PDF, Excel and CSV Exports]
```

The frontend communicates with the backend through REST API endpoints. Express handles application requests, Mongoose provides MongoDB data models, and the reporting and forecasting modules process stored application records.

## 07. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, React Router |
| Styling and UI | Tailwind CSS, Lucide React, Framer Motion |
| Charts | Recharts |
| API communication | Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Reporting | PDFKit, ExcelJS |
| Configuration | dotenv, CORS |
| Development | npm, Nodemon, VS Code |
| Version control | Git and GitHub |
| Frontend hosting | Vercel |

## 08. Main Workflows

**Inventory workflow**  
Manage products and suppliers → record stock receipts or dispatches → review available stock and movement history → identify products requiring attention.

**Commerce workflow**  
Add products to cart → review quantities → complete simulated checkout → review customer orders → manage eligible order actions.

**Forecasting workflow**  
Read stock OUT history → aggregate recent demand → compare demand periods → calculate a 30-day baseline → identify potential reorder requirements → export the analysis.

**Reporting workflow**  
Review dashboard and report metrics → inspect operational summaries → export reports in supported formats.

## 09. API Overview

Base URL for local development: `http://localhost:5000/api`

| Route | Responsibility |
|---|---|
| `/api/products` | Product records |
| `/api/suppliers` | Supplier records |
| `/api/stock` | Stock movements and history |
| `/api/cart` | Shopping cart |
| `/api/orders` | Customer order workflows |
| `/api/reports` | Operational reports and exports |
| `/api/forecast` | Demand baseline and reorder analysis |

## 10. Repository Structure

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
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
├── docs/
│   └── screenshots/
├── scripts/
├── .gitignore
└── README.md
```

This is a simplified overview of the main application structure. The active backend entry point is `backend/server.js`; the frontend entry point is `frontend/src/index.js`.

## 11. Run Locally

### Prerequisites
- Git
- Node.js and npm
- MongoDB local instance or MongoDB Atlas connection
- PowerShell (for the Windows commands below)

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

Configure your own database connection in `backend/.env`. Example for a local MongoDB instance:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/inventranexus
PORT=5000
NODE_ENV=development
```

For MongoDB Atlas, use your own private connection string. Never commit a real `.env` file or credentials.

Start the backend:

```powershell
npm.cmd start
```

Backend: `http://localhost:5000`

### Start the frontend

Open a second terminal from the repository root:

```powershell
cd frontend
npm.cmd ci
npm.cmd start
```

Frontend: `http://localhost:3000`

### Create a production build

```powershell
cd frontend
npm.cmd run build
```

## 12. Validation Notes

The following checks have been performed during project development:

- Frontend production build completed successfully.
- Backend connected to MongoDB.
- Forecast API returned product-level demand analysis from stored product and stock OUT records.
- Forecasting page loaded on the local application and on the published frontend.
- Forecast CSV export completed successfully.
- PDF and Excel report export workflows were implemented and tested during development.

These are development checks, not a claim of a complete automated test suite, independent security audit or production-scale load test.

## 13. Current Limitations

- Forecasting currently uses a historical baseline, not a trained ML forecasting model.
- Stock OUT is treated as dispatch demand; transaction reasons are not separately classified in the current baseline.
- Login and role handling are demonstration-level and require stronger server-side authentication and authorization before production use.
- Checkout payment choices are simulated; no live payment gateway is connected.
- USD/INR display uses a fixed demonstration conversion rate, not a live exchange-rate service.
- Demonstration data is synthetic and does not represent a real business.
- Production security, monitoring, automated testing and scalability require further hardening.

## 14. Future Enhancements

- Trained time-series demand forecasting with model evaluation.
- More detailed demand history and seasonal analysis.
- Server-side authentication and role-based authorization.
- Transaction-safe inventory and order operations.
- Automated integration and end-to-end testing.
- Improved monitoring, validation and production configuration.

## 15. Author

**Kunal Sadhu**  
GitHub: [@kunalsadhudata](https://github.com/kunalsadhudata)

---

*InventraNexus demonstrates full-stack development, database-driven inventory workflows, commerce operations, reporting and historical demand analysis.*
