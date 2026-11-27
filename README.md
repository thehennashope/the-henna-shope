# The Henna Shope

Full-stack e-commerce web application for **The Henna Shope** (Naila's Henna Studio), structured with a separated React + Vite frontend and Express + MongoDB backend.

## Project Structure

```
henna-store/
├── frontend/               # React 18 + Vite + React Router DOM
│   ├── public/             # Static images & brand assets
│   └── src/
│       ├── components/     # Reusable UI components (Navbar, Footer, ProductCard, etc.)
│       ├── context/        # AuthContext, StoreContext, CartContext
│       ├── layouts/        # MainLayout, AdminLayout
│       ├── pages/          # Lazy-loaded public, cart, auth, and admin pages
│       ├── routes/         # AppRoutes & ProtectedAdminRoute
│       ├── services/       # API client & domain services
│       ├── styles/         # Storefront & Admin stylesheets
│       └── utils/          # Formatters & helpers
├── backend/                # Express + Mongoose REST API
│   ├── scripts/            # Admin seeding & utility scripts
│   └── src/
│       ├── config/         # MongoDB connection
│       ├── controllers/    # Auth, Products, Categories, Orders
│       ├── middleware/     # JWT admin guard & error handling
│       ├── models/         # Mongoose schemas
│       └── routes/         # API route definitions
├── .gitignore
└── README.md
```

## Running Locally

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Production Build (Frontend)

```bash
cd frontend
npm run build
```
