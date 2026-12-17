# Shitaks - E-commerce Backend

Full-featured MERN backend with distributed task queue (BullMQ + Redis) for the Shitaks e-commerce platform.

## Features

✅ **User Authentication** - JWT-based auth with role-based access  
✅ **Product Management** - Full CRUD with categories  
✅ **Order Management** - Order creation, tracking, status updates  
✅ **Distributed Task Queue** - Async jobs (emails, reports, imports)  
✅ **MongoDB Integration** - Complete data models  
✅ **Error Handling** - Comprehensive middleware & validation  
✅ **CORS Support** - Frontend integration ready  
✅ **Docker Support** - MongoDB, Redis, Mongo Express, Redis Commander  

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Web Framework**: Express.js
- **Database**: MongoDB
- **Queue**: BullMQ + Redis
- **Authentication**: JWT
- **Hashing**: bcryptjs

## Installation

### 1. Clone & Navigate

```bash
cd server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

```bash
cp .env.example .env
```

Then edit `.env` with your values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shitaks
JWT_SECRET=your_super_secret_key
REDIS_URL=redis://localhost:6379
```

### 4. Start Services (Docker)

```bash
npm run docker:up
```

This starts:
- **MongoDB** on `localhost:27017`
- **Redis** on `localhost:6379`
- **Mongo Express** UI on `http://localhost:8082`
- **Redis Commander** UI on `http://localhost:8081`

### 5. Run Server & Worker

**Terminal 1 - Server:**
```bash
npm run dev
```

**Terminal 2 - Queue Worker:**
```bash
npm run dev:worker
```

Or run both:
```bash
npm run dev:all
```

## API Endpoints

### Authentication
```bash
POST   /api/auth/register          # Register user
POST   /api/auth/login             # Login user
GET    /api/auth/profile           # Get user profile (auth required)
PUT    /api/auth/profile           # Update profile (auth required)
```

### Products
```bash
GET    /api/products               # Get all products
GET    /api/products/:id           # Get product by ID
GET    /api/products/search?q=text # Search products
POST   /api/products               # Create product (admin only)
PUT    /api/products/:id           # Update product (admin only)
DELETE /api/products/:id           # Delete product (admin only)
```

### Orders
```bash
POST   /api/orders                 # Create order (auth required)
GET    /api/orders/user/my-orders  # Get user's orders (auth required)
GET    /api/orders/:id             # Get order details
PUT    /api/orders/:id/status      # Update order status (admin only)
GET    /api/orders                 # Get all orders (admin only)
```

## Example Requests

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Product (Admin)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Laptop",
    "sku": "SKU001",
    "description": "High-performance laptop",
    "category": "CATEGORY_ID",
    "price": 50000,
    "stock": 10,
    "images": ["image_url"]
  }'
```

### Create Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "items": [
      {
        "productId": "PRODUCT_ID",
        "quantity": 2
      }
    ],
    "shippingAddress": {
      "street": "123 Main St",
      "city": "Mumbai",
      "state": "MH",
      "zip": "400001",
      "country": "India"
    },
    "paymentMethod": "card",
    "email": "user@example.com"
  }'
```

## Project Structure

```
server/
├── src/
│   ├── app.js                    # Express app setup
│   ├── server.js                 # Server entry point
│   ├── config/
│   │   ├── db.js                # MongoDB connection
│   │   ├── queue.js             # Redis & BullMQ setup
│   │   └── env.js               # Environment config
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Product.js           # Product schema
│   │   ├── Order.js             # Order schema
│   │   └── Category.js          # Category schema
│   ├── routes/
│   │   ├── auth.js              # Auth routes
│   │   ├── products.js          # Product routes
│   │   └── orders.js            # Order routes
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   ├── productController.js # Product logic
│   │   └── orderController.js   # Order logic
│   ├── middleware/
│   │   ├── auth.js              # JWT middleware
│   │   └── errorHandler.js      # Error handling
│   ├── tasks/
│   │   └── index.js             # Queue task handlers
│   └── utils/
│       └── validators.js        # Validation utilities
├── workers/
│   └── queueWorker.js           # Queue worker process
├── package.json
├── .env.example
├── docker-compose.yml
└── README.md
```

## Available npm Scripts

```bash
npm start          # Start production server
npm run dev        # Start dev server with nodemon
npm run worker     # Start queue worker
npm run dev:worker # Start worker with nodemon
npm run dev:all    # Run server + worker concurrently
npm run docker:up  # Start all Docker services
npm run docker:down # Stop Docker services
npm run docker:logs # View Docker logs
```

## Queue Tasks

The system automatically processes these tasks:

1. **sendOrderConfirmation** - Email when order is placed
2. **sendOrderStatusUpdate** - Notification when order status changes
3. **generateSalesReport** - Create sales analytics report
4. **processBulkOrders** - Import multiple orders
5. **sendPromoEmail** - Send promotional emails
6. **generateInventoryReport** - Inventory analytics

## Database Models

### User
- name, email, phone
- password (hashed)
- address (optional)
- role (customer/admin)
- avatar
- verified status
- timestamps

### Product
- name, sku, description
- category (reference)
- price, discount, stock
- images, rating
- reviews
- featured status
- timestamps

### Order
- orderId (unique)
- user (reference)
- items (product + quantity)
- amounts (total, discount, tax, final)
- shipping address
- payment & order status
- tracking number
- timestamps

### Category
- name, slug
- description, image
- timestamp

## Monitoring

**Mongo Express** (Database UI):  
`http://localhost:8082`

**Redis Commander** (Queue UI):  
`http://localhost:8081`

## Architecture

```
Frontend (React)
    ↓ (HTTP)
┌─────────────────┐
│  Express.js API │  ← Main server (port 5000)
└────────┬────────┘
         │
    ┌────┴───────────┬──────────────┐
    ↓                ↓              ↓
┌─────────┐    ┌──────────┐   ┌─────────────┐
│ MongoDB │    │  Redis   │   │  BullMQ    │
│  (Data) │    │  (Queue) │   │ (Tasks)    │
└─────────┘    └──────────┘   └──────┬──────┘
                                     ↓
                              ┌─────────────┐
                              │   Worker    │  ← Background process
                              │  (Async)    │
                              └─────────────┘
```

## Common Issues

**MongoDB Connection Error**
```bash
# Ensure Docker container is running
docker-compose ps
# Restart if needed
npm run docker:down && npm run docker:up
```

**Redis Connection Error**
- Check Redis is running: `docker-compose logs redis`
- Verify Redis URL in `.env`

**Queue Jobs Not Processing**
- Ensure worker is running: `npm run worker`
- Check worker logs for errors

**Authentication Token Errors**
- Token in header must be: `Authorization: Bearer TOKEN`
- Token expires after 7 days (configurable in `.env`)

## Deployment Checklist

- [ ] Update `JWT_SECRET` in `.env`
- [ ] Change `SMTP_*` credentials for email
- [ ] Set `NODE_ENV=production`
- [ ] Configure MongoDB Atlas (instead of local)
- [ ] Configure Redis Cloud (instead of local)
- [ ] Setup SSL/HTTPS
- [ ] Add rate limiting
- [ ] Enable CORS properly
- [ ] Setup logging service
- [ ] Configure error tracking

## Next Steps

1. ✅ Add more task handlers in `src/tasks/index.js`
2. Add file upload functionality
3. Implement payment gateway (Stripe/Razorpay)
4. Add email service integration
5. Setup API documentation (Swagger)
6. Add request validation schemas
7. Implement caching layer
8. Add metrics & monitoring

## License

MIT
