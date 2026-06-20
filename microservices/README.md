# Microservices Architecture (User, Products, Orders, Notifications)

This folder contains a microservices-based split of the platform:

- API Gateway: http://localhost:8080
- User Service: http://localhost:5001
- Product Service: http://localhost:5002
- Order Service: http://localhost:5003
- Notification Service: http://localhost:5004

## Services

1. api-gateway
   - Routes traffic to downstream services
   - `/api/auth`, `/api/users` -> user-service
   - `/api/products` -> product-service
   - `/api/orders` -> order-service
   - `/api/notifications` -> notification-service

2. user-service
   - Sign-in endpoint
   - Test accounts (2 users + 1 admin)

3. product-service
   - Product CRUD and inventory endpoints
   - MongoDB-backed

4. order-service
   - Basic order create/list/status update

5. notification-service
   - Email notification API stub

## Run with Docker

From project root:

- `docker compose -f docker-compose.microservices.yml up --build`

## Frontend gateway configuration

Set frontend API URL to:

- `VITE_API_URL=http://localhost:8080/api`

## Notes

- This is a migration scaffold to microservices architecture.
- Existing monolith backend remains intact for backward compatibility.
- Next step: split shared auth, schema contracts, and event-driven communication.
