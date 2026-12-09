
# INVENTRA NEXUS
## System Architecture Documentation

### 1. Project Overview

INVENTRA NEXUS is an AI-enabled smart inventory and integrated commerce system designed to simplify inventory management, supplier management, stock tracking, reporting and commerce operations.

### 2. Technology Stack

**Frontend**
- React.js
- JavaScript
- Tailwind CSS
- React Router DOM
- Axios
- Recharts
- Framer Motion
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API architecture

**Database**
- MongoDB
- Mongoose ODM

### 3. System Architecture

The application follows a client-server architecture.

1. User interacts with the React frontend.
2. React components handle the interface and application navigation.
3. Axios sends HTTP requests to the backend.
4. Express.js receives and processes API requests.
5. Mongoose communicates with MongoDB.
6. The backend returns JSON responses.
7. React updates the interface using the received data.

### 4. Frontend Structure

Main directories:

- components/layout
- components/ui
- context
- pages
- api
- theme
- styles

Main application entry:
frontend/src/index.js

Application routing:
frontend/src/App.js

API configuration:
frontend/src/api/axios.js

### 5. Backend Structure

Main application entry:
backend/server.js

Main directories:

- controllers
- middleware
- models
- routes

The backend provides REST API endpoints for products, suppliers, stock, reports, cart and orders.

### 6. API Modules

- /api/products
- /api/suppliers
- /api/stock
- /api/reports
- /api/cart
- /api/orders

### 7. Database Layer

MongoDB stores application information.

Mongoose provides schema-based data modelling and database operations.

Main data entities include:

- Products
- Suppliers
- Cart
- Stock Transactions
- Orders

### 8. Security and Validation

The application implements input validation, MongoDB ObjectId validation, stock quantity validation and error handling.

Supplier and product deletion operations include safeguards against deleting records with dependent inventory data.

### 9. Deployment Architecture

The backend is deployed using Render and the database is hosted through MongoDB Atlas.

The frontend deployment configuration will be documented after production verification.

### 10. Conclusion

INVENTRA NEXUS combines inventory management, supplier operations, stock tracking and commerce functionality through a modular client-server architecture.
