# StyleKart - Online Clothing E-Commerce Platform

A comprehensive full-stack e-commerce web application built with React.js, Node.js, Express.js, and PostgreSQL.

## Features

### Frontend Features
- 🛍️ Product browsing by category (Men, Women, Kids)
- 🔍 Advanced search with debounce
- 🎯 Filters: brand, price range, size, color
- ❤️ Wishlist functionality
- 🛒 Shopping cart with quantity management
- 💳 Checkout with address form and payment options
- 👤 User dashboard with order history
- ⚙️ Profile management
- 🛠️ Admin panel with:
  - Dashboard with analytics
  - Product management (CRUD)
  - Order management
  - Coupon management
- 📱 Fully responsive design
- 🌙 Dark/Light mode toggle
- ✨ Framer Motion animations

### Backend Features
- 🔐 JWT-based authentication
- 👥 Role-based access control (Admin/User)
- 📦 RESTful API design
- 🛡️ Password hashing with bcrypt
- 📝 Input validation
- 🔄 Real-time updates with Socket.io

## Tech Stack

### Frontend
- React.js with Vite
- Tailwind CSS
- Framer Motion
- Axios
- Zustand (State Management)
- React Router DOM
- React Hot Toast

### Backend
- Node.js
- Express.js
- PostgreSQL
- JWT (JSON Web Tokens)
- Socket.io
- Bcrypt
- Dotenv

## Project Structure

```
stylekart/
├── database/
│   └── schema.sql          # Database schema and seed data
├── backend/
│   ├── config/
│   │   └── db.js          # Database configuration
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Auth, error handling
│   ├── models/           # Database models
│   ├── routes/          # API routes
│   ├── server.js        # Express server
│   ├── package.json
│   └── .env             # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── layouts/     # Layout wrappers
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   ├── store/       # Zustand stores
│   │   ├── App.jsx      # Main app
│   │   └── main.jsx     # Entry point
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v14+)
- npm or yarn

### Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE stylekart;
```

2. Run the schema script:
```bash
psql -U postgres -d stylekart -f database/schema.sql
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd stylekart/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create .env file:
```env
PORT=5000
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=stylekart
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:5173
```

4. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd stylekart/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create .env file (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

### Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### Test Credentials

- **Admin User:**
  - Email: admin@stylekart.com
  - Password: admin123

- **Regular User:**
  - Email: user@example.com
  - Password: user123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `GET /api/products/category/:category` - Get products by category

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/item/:id` - Update cart item
- `DELETE /api/cart/item/:id` - Remove cart item

### Orders
- `POST /api/orders/create` - Create new order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/admin/all` - Admin: Get all orders

### Wishlist
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist/add` - Add to wishlist
- `DELETE /api/wishlist/remove/:productId` - Remove from wishlist

### Coupons
- `POST /api/coupons/validate` - Validate coupon code
- `GET /api/coupons/admin/all` - Admin: Get all coupons

## Deployment

### Backend (Render/Railway)
1. Push code to GitHub
2. Connect to Render/Railway
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Push code to GitHub
2. Connect to Vercel/Netlify
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Deploy

### Database (Supabase/Neon)
1. Create PostgreSQL instance
2. Get connection string
3. Update backend .env
4. Run schema.sql

## License

MIT License
