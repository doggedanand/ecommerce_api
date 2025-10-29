E-Commerce API

A simple RESTful API for an e-commerce platform built with Node.js, Express, and MongoDB.
This project handles authentication, product management, cart operations, and order processing (including admin controls).

Features

User authentication (Register, Login, JWT-based)
Product listing and management
Shopping cart operations
Order creation, update, and cancellation
Admin panel for managing orders
Proper error handling and role-based access control
CORS enabled
Environment variable support using .env file

Tech Stack

Node.js
Express.js
MongoDB (Mongoose)
JWT Authentication
Joi (for validation)
dotenv
cors
bcrypt

Installation

1- Clone the repository
    git clone
    cd ecommerce_api
2- Install dependencies
    npm install
3- Create a .env file in the root folder and add:
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/ecommerce
    JWT_SECRET=secret_123
    JWT_EXPIRES_IN=7d
    NODE_ENV=development
4- Start the server
    npm start
5- Visit
    http://localhost:5000
    
API Routes

| Route                      | Method          | Description                      |
| -------------------------- | --------------- | -------------------------------- |
| `/auth/register`           | POST            | Register new user                |
| `/auth/login`              | POST            | Login user                       |
| `/products`                | GET             | Get all products                 |
| `/cart`                    | GET/POST/DELETE | Manage cart                      |
| `/orders`                  | POST/GET        | Create or get orders             |
| `/admin/orders`            | GET             | Get all orders (Admin only)      |
| `/admin/orders/:id/status` | PATCH           | Update order status (Admin only) |


