# Suguna Appliance Sales & Service Management System

A complete full-stack mobile-first web application for managing appliance sales and service operations.

## 📦 Tech Stack

### Frontend
- React.js
- Tailwind CSS
- Lucide React Icons
- Axios
- React Router DOM
- Razorpay SDK

### Backend
- Node.js
- Express.js
- MySQL (MariaDB)
- JWT Authentication
- Twilio SMS (OTP)
- Razorpay Payment Gateway

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v20+
- MySQL/MariaDB
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd node-backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env` file and update with your credentials:
     - Twilio credentials (for SMS/OTP)
     - Razorpay keys
     - Database credentials

4. Initialize database and seed data:
```bash
npm run seed
```

5. Start the server:
```bash
npm start
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
yarn install
```

3. Start development server:
```bash
yarn start
```

Frontend will run on `http://localhost:3000`

## 👤 User Roles

### Customer
- Browse products
- Add to cart and checkout
- Book appliance services
- Track orders and service requests
- OTP-based login

### Admin
- **Phone:** +919876543210
- **OTP:** 123456 (in development mode)

Admin Features:
- Dashboard with analytics
- Product management (CRUD)
- Order management
- Service request management
- Offline sales recording
- Business reports

## 📊 Database Schema

- **users** - Customer and admin accounts
- **products** - Product catalog
- **orders** - Customer orders
- **order_items** - Order line items
- **service_requests** - Appliance service bookings
- **offline_sales** - In-shop sales records
- **otp_verifications** - OTP storage (temporary)

## 📱 Features

### Customer Features
1. OTP-based authentication (SMS)
2. Product browsing with category filters
3. Shopping cart
4. Razorpay payment integration
5. Service booking
6. Order tracking
7. SMS notifications

### Admin Features
1. Dashboard with KPIs
2. Product inventory management
3. Order status updates
4. Service request management
5. Offline sales recording
6. Sales reports (daily/monthly/yearly)

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone
- `POST /api/auth/verify-otp` - Verify OTP and login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - List all products
- `GET /api/products/categories` - Get categories
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my` - Get my orders
- `GET /api/orders` - Get all orders (Admin)
- `GET /api/orders/:id` - Get order details
- `PATCH /api/orders/:id/status` - Update order status (Admin)

### Services
- `POST /api/services` - Create service request
- `GET /api/services/my` - Get my service requests
- `GET /api/services` - Get all requests (Admin)
- `GET /api/services/:id` - Get request details
- `PATCH /api/services/:id/status` - Update status (Admin)

### Offline Sales
- `POST /api/offline-sales` - Record sale (Admin)
- `GET /api/offline-sales` - Get sales records (Admin)

### Reports
- `GET /api/reports/dashboard` - Dashboard stats (Admin)
- `GET /api/reports/sales` - Sales reports (Admin)
- `GET /api/reports/top-products` - Top products (Admin)

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment

## 📱 Testing

### Test Credentials

**Admin Login:**
- Phone: +919876543210
- OTP: 123456

**New Customer:**
- Use any valid phone number (e.g., +919999999999)
- OTP: 123456 (in development mode)

**Test Payment:**
- Use Razorpay test cards
- Card: 4111 1111 1111 1111
- CVV: Any 3 digits
- Expiry: Any future date

## 📧 SMS Notifications

The system sends SMS via Twilio for:
- OTP verification
- Order confirmations
- Service request confirmations
- Status updates

**Development Mode:** SMS are logged to console when Twilio credentials are not configured.

## 💳 Payment Integration

Razorpay is integrated for:
- Product purchases
- Test mode enabled by default
- Webhook support for payment verification

## 📝 Sample Data

The system includes 12 sample products across categories:
- Television
- Air Conditioner
- Refrigerator
- Washing Machine
- Microwave
- Water Purifier
- Kitchen Appliances
- Cooler
- Fan
- Iron

## 🚀 Deployment

### Backend Deployment
1. Set up MySQL database
2. Configure environment variables
3. Run database migrations
4. Start Node.js server

### Frontend Deployment
1. Build React app: `yarn build`
2. Deploy build folder to hosting service
3. Configure environment variables

## 🔐 Environment Variables

### Backend (.env)
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Suguna@69
DB_NAME=suguna_app
JWT_SECRET=supersecretkey

TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_VERIFY_SERVICE_SID=your_twilio_verify_service_sid
TWILIO_PHONE_NUMBER=your_twilio_phone_number

RAZORPAY_KEY_ID=rzp_test_OohlIhrhNwAeer
RAZORPAY_KEY_SECRET=C9K2uV47vs3jzfFLN3EHLrzK

FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_RAZORPAY_KEY_ID=rzp_test_OohlIhrhNwAeer
```

## 📞 Support

For issues or questions, contact the development team.

## 📜 License

ISC License

---

Built with ❤️ for Suguna Appliances
