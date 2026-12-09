
# INVENTRA NEXUS
# Technical Documentation

## 1. Introduction

INVENTRA NEXUS is a web-based inventory and integrated commerce management application developed using the MERN stack.

It provides a centralized platform for managing products, suppliers, inventory transactions, shopping cart operations, orders and reports.

## 2. Frontend Implementation

The frontend is developed using React.js.

### Main Technologies

- React.js – Component-based user interface.
- React Router DOM – Application navigation.
- Axios – HTTP communication with backend APIs.
- Tailwind CSS – UI styling.
- Recharts – Data visualization.
- Framer Motion – Interface animations.
- Lucide React – Icons.

### Main Pages

1. Login
2. Dashboard
3. Products
4. Stock Management
5. Suppliers
6. Supplier Details
7. Shopping Cart
8. Checkout
9. Customer Orders
10. Reports
11. Settings

### Context Management

The application uses React Context for:

- Theme management.
- Currency management.

## 3. Backend Implementation

The backend uses Node.js and Express.js.

Main entry point:

backend/server.js

The server handles API requests, database connectivity and application services.

### API Endpoints

| Module | Endpoint |
|---|---|
| Products | /api/products |
| Suppliers | /api/suppliers |
| Stock | /api/stock |
| Reports | /api/reports |
| Cart | /api/cart |
| Orders | /api/orders |

## 4. Product Management

Product management supports:

- Adding products.
- Retrieving product records.
- Updating product information.
- Deleting eligible products.
- Assigning suppliers.
- Product category and price management.
- Stock quantity management.

Product validation is implemented to maintain data consistency.

## 5. Supplier Management

Supplier management provides:

- Supplier registration.
- Supplier information retrieval.
- Supplier updates.
- Supplier deletion.
- Linked product information.
- Inventory-related supplier metrics.

The system prevents deletion of suppliers associated with existing products.

## 6. Stock Management

The stock management module supports:

### Stock In

Increases the available product quantity.

### Stock Out

Decreases the available product quantity.

### Stock History

Maintains records of inventory movements.

The backend uses MongoDB transactions to update product quantities and save stock transaction records together.

It also prevents stock removal when sufficient inventory is unavailable.

## 7. Database Management

MongoDB is used as the primary database.

Mongoose provides object modelling and database interaction.

Main model files include:

- productModel.js
- supplierModel.js
- stockTransactionModel.js
- cartModel.js
- orderModel.js

## 8. API Communication

Axios is used to connect the React frontend with the Express backend.

API base configuration:

frontend/src/api/axios.js

The frontend sends HTTP requests and processes JSON responses received from the backend.

## 9. Error Handling and Validation

The backend includes:

- Input validation.
- MongoDB ObjectId validation.
- Product quantity validation.
- Supplier data validation.
- Stock availability checks.
- HTTP error responses.
- Database transaction handling for stock movements.

## 10. Configuration

Environment variables are loaded through dotenv.

MongoDB connection configuration uses MONGO_URI.

The backend uses PORT from the environment or defaults to port 5000.

Sensitive credentials should remain outside the GitHub repository.

## 11. Deployment

The backend is deployed on Render.

MongoDB Atlas is used for cloud database connectivity.

Frontend production deployment and environment-specific API configuration are subject to final deployment verification.

## 12. Conclusion

INVENTRA NEXUS integrates inventory operations, supplier management, stock tracking and commerce-related modules into a centralized web application.

Its modular architecture supports maintainability, organized development and future enhancements.
