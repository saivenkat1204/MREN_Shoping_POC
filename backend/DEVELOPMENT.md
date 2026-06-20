# E-Commerce Backend - Development Guide

## Project Structure

```
backend/
├── server.js                 # Express app entry point
├── package.json
├── Dockerfile
├── .env.example
├── .gitignore
└── src/
    ├── config/              # Configuration files
    │   └── database.js       # MongoDB connection
    ├── middleware/           # Express middleware
    │   ├── auth.js           # JWT authentication
    │   └── errorHandler.js   # Global error handler
    ├── models/               # Mongoose schemas (TODO)
    │   ├── User.js
    │   ├── Product.js
    │   ├── Order.js
    │   └── Review.js
    ├── services/             # Business logic
    │   ├── kafka.js          # Kafka producer/consumer
    │   └── email.js          # Email service (TODO)
    ├── routes/               # API endpoints
    │   ├── auth.js
    │   ├── products.js
    │   ├── orders.js
    │   └── users.js
    ├── controllers/          # Route handlers (TODO)
    │   ├── authController.js
    │   ├── productController.js
    │   ├── orderController.js
    │   └── userController.js
    └── utils/                # Utility functions (TODO)
        ├── validators.js
        ├── helpers.js
        └── constants.js
```

## Key Features

### ✅ Implemented
- Express server setup with middleware
- MongoDB connection configuration
- Redis client initialization

- JWT authentication middleware
- Global error handling
- CORS and security headers
- Rate limiting
- Request logging with Morgan
- Request compression
- Health check endpoint

### 🔄 Ready to Implement
- Database models (User, Product, Order, Review)
- Authentication routes (register, login, refresh token)
- Product management (CRUD)
- Shopping cart functionality
- Order processing
- Payment integration
- User profile management
- Admin dashboard
- Email notifications
- Search and filtering
- Reviews and ratings
- Inventory management

## API Response Format

All API responses follow this standard format:

```json
{
  "success": true|false,
  "message": "string",
  "data": {},
  "error": "string (optional)"
}
```

## Environment Variables

See `.env.example` for all available configuration options.

**Important**: Never commit `.env` file. Use `.env.example` as template.

## Running the Backend

### Development
```bash
npm install
npm run dev
```

### Production
```bash
npm install --production
npm start
```

### Testing
```bash
npm test
```

### Linting
```bash
npm run lint
```

## Database

### Connection
- Uses MongoDB with Mongoose ODM
- Connection pooling: 5-10 connections
- Auto-reconnect on failure

### Models to Create
- User (email, password, profile)
- Product (name, description, price, inventory)
- Order (items, total, status)
- Review (product, rating, comment)

## Caching Strategy

Redis is used for:
1. **Session Management**: Store JWT tokens and user sessions
2. **Product Cache**: Cache popular products
3. **User Cache**: Cache user profile data
4. **Rate Limit Store**: Track API request limits
5. **Cart Data**: Temporary shopping cart storage

Example cache keys:
```
user:{userId}:{field}
product:{productId}
session:{token}
cart:{userId}
```

## Authentication Flow

1. User registers/logs in
2. Backend generates JWT token
3. Client stores token in localStorage
4. Client sends token in Authorization header: `Bearer {token}`
5. Middleware verifies token on protected routes
6. Refresh token endpoint to get new token when expired

## Error Handling

All errors are caught by the global error handler middleware and return consistent error responses with appropriate HTTP status codes.

```javascript
// In any route:
if (!resource) {
  return res.status(404).json({
    success: false,
    message: 'Resource not found'
  });
}
```

## Dependencies

### Production
- **express**: Web framework
- **mongoose**: MongoDB ODM
- **redis**: Cache client
- **jsonwebtoken**: JWT generation/verification
- **bcryptjs**: Password hashing
- **axios**: HTTP requests
- **dotenv**: Environment variables
- **helmet**: Security headers
- **cors**: CORS middleware
- **express-validator**: Input validation
- **morgan**: Request logging
- **compression**: Response compression
- **express-rate-limit**: Rate limiting

### Development
- **nodemon**: Auto-reload on file changes
- **jest**: Testing framework
- **eslint**: Code linting

## Next Steps

1. Create User model and routes
2. Create Product model and routes  
3. Implement authentication
4. Create Order model and checkout flow
5. Implement payment gateway
6. Add API documentation
7. Write tests
