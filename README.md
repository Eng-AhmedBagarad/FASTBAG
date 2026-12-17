# FASTBAG — Grocery Delivery Platform

FASTBAG is a web-based grocery delivery platform with a customer storefront and an administrative interface. It provides product browsing, customer registration and authentication, order placement, and order management workflows.

> **Project status:** Development project. A complete production security and deployment review is still required before public production use.

## Features

### Customer storefront
- Browse available products and product details.
- Register and sign in to a customer account.
- Place delivery orders.
- Provide a delivery address and select a payment method.
- View personal orders and order status.

### Administration
- Manage products, including product images.
- View and manage customer orders.
- Assign orders to couriers.
- View user statistics and user records.
- Create user accounts with supported roles.

### Courier workflow
- View assigned courier orders.
- Update order statuses through authorized endpoints.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password hashing | bcryptjs |
| File uploads | Multer |
| Configuration | dotenv |

## Project Structure

```text
FASTBAG/
├── website/
│   ├── Backend/
│   │   ├── src/
│   │   │   ├── middleware/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   ├── scripts/
│   │   │   ├── uploads/
│   │   │   └── utils/
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── Frontend/
│       ├── css/
│       ├── img/
│       ├── js/
│       ├── logo/
│       ├── index.html
│       ├── shop.html
│       ├── checkout.html
│       └── admin.html
│
├── .gitignore
└── README.md
```

## Requirements

Install the following before running the application:

- Node.js and npm.
- MongoDB running locally or an accessible MongoDB instance.
- Git (optional, for cloning the repository).

## Installation and Setup

### 1. Clone the repository

```powershell
git clone https://github.com/Eng-AhmedBagarad/FASTBAG.git
cd FASTBAG
```

### 2. Install backend dependencies

```powershell
cd website/Backend
npm install
```

### 3. Configure environment variables

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Edit `website/Backend/.env` and replace all example values with your own configuration.

| Variable | Description |
|---|---|
| `PORT` | Backend server port. Defaults to `4000` if not set. |
| `MONGODB_URI` | MongoDB connection string. |
| `JWT_SECRET` | Long, random secret used to sign authentication tokens. |
| `PRIMARY_ADMIN_NAME` | Name used when creating the initial administrator. |
| `PRIMARY_ADMIN_PHONE` | Phone number used to identify the initial administrator. |
| `PRIMARY_ADMIN_PASSWORD` | Initial administrator password. |

**Important:**
- Never commit `.env` or publish real credentials.
- Use a strong, unique `JWT_SECRET`.
- Replace all example administrator values before starting the application.
- The initial administrator seed creates an account only when the configured phone number does not already exist. It does not overwrite an existing account.

### 4. Start the backend

For development:

```powershell
npm run dev
```

Or:

```powershell
npm start
```

The default local address is:

```text
http://localhost:4000
```

The backend serves the frontend application. Open the storefront at the local server address.

## Application Pages

| Page | File |
|---|---|
| Home | `website/Frontend/index.html` |
| Shop | `website/Frontend/shop.html` |
| Checkout | `website/Frontend/checkout.html` |
| Administration | `website/Frontend/admin.html` |

## API Overview

The backend API is mounted under `/api`.

| Area | Endpoint | Purpose |
|---|---|---|
| Health | `/api/health` | Basic API health check |
| Authentication | `/api/auth/register` | Register a customer |
| Authentication | `/api/auth/login` | Authenticate a user |
| Products | `/api/products` | List products |
| Products | `/api/products/:id` | Retrieve a product |
| Products | `/api/products/upload` | Upload a product image |
| Orders | `/api/orders` | Create an order |
| Orders | `/api/orders/me` | Retrieve the authenticated user's orders |
| Orders | `/api/orders/courier/me` | Retrieve courier orders |
| Orders | `/api/orders/:id/assign` | Assign an order |
| Orders | `/api/orders/:id/status` | Update order status |
| Users | `/api/users` | List or create users, subject to authorization |
| Users | `/api/users/stats` | Retrieve user statistics |

Protected endpoints require authentication and, where applicable, role-based authorization.

## User Roles

The application supports these roles:

- `user` — Customer account.
- `admin` — Administrator.
- `subadmin` — Administrative operations.
- `courier` — Delivery operations.

Access to administrative and courier operations is controlled by backend authentication and authorization middleware.

## Development Notes

- The frontend currently uses a local API base URL: `http://127.0.0.1:4000`.
- The backend default port is `4000`.
- Uploaded product images are stored under `website/Backend/src/uploads/`.
- MongoDB must be available before the backend can complete startup.
- The frontend is served by the backend; no separate frontend build command is currently defined.

## Security and Production Considerations

Before deploying this project publicly:

1. Review authentication, authorization, and account-management workflows.
2. Configure restrictive CORS rules for approved frontend origins.
3. Use HTTPS and secure deployment secrets.
4. Review file-upload validation, file access, and storage permissions.
5. Configure production MongoDB access controls, backups, and monitoring.
6. Replace the frontend's local API URL with an environment-appropriate API configuration.
7. Review error handling, rate limiting, logging, and operational recovery procedures.
8. Test the complete customer, administrator, and courier workflows in a controlled environment.

This repository's development configuration should not be treated as a production deployment configuration.

## License

No license has been specified yet. All rights remain with the respective copyright holder unless a license is added to this repository.