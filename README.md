# E-Commerce Platform - Production MERN Stack

## Microservices Architecture (New)

A microservices scaffold is now available in [microservices/README.md](microservices/README.md) with:

- API Gateway
- User Service
- Product Service
- Order Service
- Notification Service

Use [docker-compose.microservices.yml](docker-compose.microservices.yml) to run the microservices stack.

## Phase 1: Project Setup ✅ COMPLETED

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                 │
│                    (Port 3000 - Nginx)                      │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
┌──────────────────────▼──────────────────────────────────────┐
│                   API Gateway (Optional)                    │
│                   (Port 8000 - Kong)                        │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
┌──────────────────────▼──────────────────────────────────────┐
│              Backend API (Node.js + Express)                │
│                   (Port 5000)                               │
├──────────────────────┬──────────────────────────────────────┤
│                      │                                      │
└──────────────────────┼──────────────────────────────────────┘
                       │
        ┌──────────────┐
        │              │
        ▼              ▼
    MongoDB        Email Service
    (27017)
```

### Directory Structure

```
MERN/
├── backend/
│   ├── server.js                 # Main entry point
│   ├── package.json
│   ├── Dockerfile
│   ├── .env.example
│   ├── .gitignore
│   └── src/
│       ├── config/
│       │   ├── database.js       # MongoDB connection
│       │   └── redis.js          # Redis client initialization
│       ├── middleware/
│       │   ├── auth.js           # JWT authentication
│       │   └── errorHandler.js   # Global error handler
│       ├── services/
│       │   └── kafka.js          # Kafka producer/consumer
│       └── routes/
│           ├── auth.js           # Authentication endpoints
│           ├── products.js       # Product endpoints
│           ├── orders.js         # Order endpoints
│           └── users.js          # User endpoints
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── .gitignore
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── config/
│       │   └── api.js            # Axios configuration
│       └── store/
│           └── auth.store.js     # Zustand auth store
│
├── docker-compose.yml            # Docker orchestration
└── README.md                      # This file
```

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Database**: MongoDB 7.0 (Mongoose ODM)
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, bcryptjs, Rate Limiting
- **API Documentation**: (Ready for Swagger/OpenAPI)

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite 5
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router 6
- **Notifications**: React Toastify
- **Icons**: React Icons

### DevOps
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (Frontend)
- **Orchestration**: Docker Compose (Multi-container)

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- npm 9+

### Option 1: Using Docker Compose (Recommended)

```bash
# Clone and navigate to project
cd c:\Users\vbethamcherla\practice\MERN

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 2: Local Development Setup

#### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev  # Starts with nodemon
```

#### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev  # Starts with Vite (http://localhost:3000)
```

## API Endpoints

### Base URL
- Development: `http://localhost:5000/api`
- Production: `https://api.example.com/api`

### Authentication Endpoints (Ready for implementation)
```
POST   /auth/register      # User registration
POST   /auth/login         # User login
POST   /auth/refresh-token # Refresh JWT token
POST   /auth/logout        # User logout
POST   /auth/forgot-password
POST   /auth/reset-password
```

### Product Endpoints (Ready for implementation)
```
GET    /products           # List all products
GET    /products/:id       # Get product details
POST   /products           # Create product (Admin)
PUT    /products/:id       # Update product (Admin)
DELETE /products/:id       # Delete product (Admin)
GET    /products/search    # Search products
GET    /products/filter    # Filter products
```

### Order Endpoints (Ready for implementation)
```
POST   /orders             # Create order
GET    /orders             # List user orders
GET    /orders/:id         # Get order details
PUT    /orders/:id         # Update order status
DELETE /orders/:id         # Cancel order
```

### User Endpoints (Ready for implementation)
```
GET    /users/profile      # Get user profile
PUT    /users/profile      # Update profile
PUT    /users/password     # Change password
DELETE /users/account      # Delete account
```

## Service URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017
- **Health Check**: http://localhost:5000/health

## Environment Configuration

### Backend (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://venkat_db_user:8D2fnaq5RLOdYg3r@cluster0.crtewuc.mongodb.net/?appName=Cluster0
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=E-Commerce Platform
```

## Development Workflow

### 1. Start Services
```bash
docker-compose up -d
```

### 2. Check Health
```bash
curl http://localhost:5000/health
```

### 3. View Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 4. Development
- Backend: Edit files in `backend/`, changes auto-reload with nodemon
- Frontend: Edit files in `frontend/`, changes auto-reload with Vite HMR

### 5. Rebuild Docker
```bash
docker-compose build --no-cache
docker-compose up -d
```

## Database Migrations

MongoDB is automatically initialized with the connection string. Additional data can be seeded through:
- Mongoose schema models (backend/src/models/)
- Seed scripts (to be created)

## Security Features

✅ JWT Authentication
✅ Password Hashing (bcryptjs)
✅ CORS Protection
✅ Helmet Security Headers
✅ Rate Limiting
✅ Input Validation
✅ SQL Injection Protection (MongoDB)
✅ HTTPS Ready (configure in production)

## Next Steps (Phase 2)

- [ ] Implement Database Models (User, Product, Order, Review)
- [ ] Implement Authentication Routes
- [ ] Implement Product Management Routes
- [ ] Implement Shopping Cart & Checkout
- [ ] Implement Payment Gateway Integration
- [ ] Add API Documentation (Swagger)
- [ ] Implement Admin Dashboard
- [ ] Add Unit & Integration Tests
- [ ] Setup CI/CD Pipeline (GitHub Actions)
- [ ] Deploy to Production (AWS/GCP/Azure)

## Production Deployment

### Security Checklist
- [ ] Change all default passwords and secrets
- [ ] Enable HTTPS/SSL certificates
- [ ] Setup CORS whitelist properly
- [ ] Configure environment variables
- [ ] Setup database backups
- [ ] Setup monitoring & logging
- [ ] Enable rate limiting
- [ ] Setup DDoS protection
- [ ] Enable database encryption

### Performance Optimization
- [ ] Enable caching headers
- [ ] Setup CDN for static assets
- [ ] Optimize database queries
- [ ] Implement pagination
- [ ] Compress API responses
- [ ] Setup load balancing
- [ ] Monitor API performance

## Monitoring & Logging

(To be implemented in Phase 2)
- [ ] Winston logging
- [ ] ELK Stack (Elasticsearch, Logstash, Kibana)
- [ ] Prometheus metrics
- [ ] Grafana dashboards

## Troubleshooting

### MongoDB Connection Issues
```bash
docker-compose logs mongodb
docker-compose exec mongodb mongosh -u root -p password
```

### Redis Connection Issues
```bash
docker-compose logs redis
docker-compose exec redis redis-cli -a password ping
```

### Kafka Issues
```bash
docker-compose logs kafka
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092
```

## Contributing Guidelines

1. Create feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/feature-name`
4. Submit pull request

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
