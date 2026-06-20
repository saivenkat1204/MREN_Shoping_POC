# Quick Reference Commands

## Starting Development

```bash
# Option 1: Using Docker Compose (All services)
docker-compose up -d

# Option 2: Run services individually
docker-compose up -d mongodb
docker-compose up -d redis
docker-compose up -d kafka
docker-compose up -d backend
docker-compose up -d frontend
```

## Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
docker-compose logs -f redis
docker-compose logs -f kafka
```

## Database Operations

```bash
# Access MongoDB shell
docker-compose exec mongodb mongosh -u root -p password

# Backup database
docker-compose exec mongodb mongodump --out backup

# Restore database
docker-compose exec mongodb mongorestore backup
```

## Local Development (No Docker)

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Building for Production

### Backend
```bash
cd backend
npm ci --production
npm run build  # If applicable
docker build -t ecommerce-backend:latest .
docker run -p 5000:5000 ecommerce-backend:latest
```

### Frontend
```bash
cd frontend
npm ci --production
npm run build
docker build -t ecommerce-frontend:latest .
docker run -p 3000:80 ecommerce-frontend:latest
```

## Health Checks

```bash
# Backend health
curl http://localhost:5000/health

# MongoDB connection
curl http://localhost:5000/health | jq .

# Frontend
curl http://localhost:3000
```

## Cleanup

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: Deletes data)
docker-compose down -v

# Remove all containers
docker-compose down --remove-orphans

# Prune Docker system
docker system prune -a
```

## Development Workflow

### 1. Setup
```bash
# Initial setup
./setup.sh  # Linux/Mac
setup.bat   # Windows

# Or manual
docker-compose up -d
```

### 2. Code
- Edit files in `backend/` and `frontend/`
- Changes auto-reload (nodemon for backend, HMR for frontend)

### 3. Test
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### 4. Commit
```bash
git add .
git commit -m "Feature: Add feature description"
git push origin feature-branch
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000  # Linux/Mac
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

### Docker Not Running
```bash
# Start Docker daemon
# Linux: systemctl start docker
# Mac/Windows: Open Docker Desktop application
```

### Memory Issues
```bash
# Increase Docker memory limit
# Docker Desktop → Settings → Resources → Memory
```

### Database Connection Issues
```bash
# Check MongoDB is running
docker-compose ps

# Verify credentials
docker-compose exec mongodb mongosh -u root -p password

# Check network connectivity
docker network ls
docker network inspect ecommerce_ecommerce-network
```

## Performance Testing

```bash
# Load test backend
docker run -it --rm grafana/k6 run --vus 10 --duration 30s \
  https://raw.githubusercontent.com/grafana/k6/master/samples/http_get.js

# Monitor resources
docker stats

# View Kafka metrics
docker-compose exec kafka kafka-consumer-groups --list \
  --bootstrap-server localhost:9092
```

## Useful Aliases (Add to ~/.bashrc or ~/.zshrc)

```bash
alias dc='docker-compose'
alias dcup='docker-compose up -d'
alias dcdown='docker-compose down'
alias dclogs='docker-compose logs -f'
alias dcps='docker-compose ps'
```

## IDE Setup Tips

### VS Code
- Install Docker extension
- Install REST Client for API testing
- Use `.http` files for API requests

### WebStorm/IntelliJ
- Configure Docker compose integration
- Setup Node.js interpreter from Docker container

## Git Workflows

```bash
# Feature branch
git checkout -b feature/add-product-management
# ... make changes ...
git add .
git commit -m "feat: Add product CRUD operations"
git push origin feature/add-product-management

# Create PR and merge
```

## API Testing

### Using REST Client Extension (VS Code)

Create `test.http` file:
```http
### Get Health
GET http://localhost:5000/health

### Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

### Get Products
GET http://localhost:5000/api/products
Authorization: Bearer your_token_here
```

### Using curl

```bash
curl -X GET http://localhost:5000/health
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```
