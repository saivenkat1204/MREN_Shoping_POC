#!/bin/bash

# E-Commerce Platform Setup Script
# This script sets up the development environment

set -e

echo "╔════════════════════════════════════════════════════╗"
echo "║  E-Commerce Platform - Development Setup          ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✅ Docker found"

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker Compose found"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "⚠️  Node.js is not installed. You may need it for local development."
else
    NODE_VERSION=$(node -v)
    echo "✅ Node.js $NODE_VERSION found"
fi

echo ""
echo "Setting up environment files..."

# Backend .env
if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env"
else
    echo "⚠️  backend/.env already exists"
fi

# Frontend .env
if [ ! -f "frontend/.env" ]; then
    cp frontend/.env.example frontend/.env
    echo "✅ Created frontend/.env"
else
    echo "⚠️  frontend/.env already exists"
fi

echo ""
echo "Building Docker images..."
docker-compose build

echo ""
echo "Starting services..."
docker-compose up -d

echo ""
echo "Waiting for services to be ready..."
sleep 10

echo ""
echo "╔════════════════════════════════════════════════════╗"
echo "║  ✅ Setup Complete!                               ║"
echo "╠════════════════════════════════════════════════════╣"
echo "║  Frontend:  http://localhost:3000                 ║"
echo "║  Backend:   http://localhost:5000                 ║"
echo "║  MongoDB:   localhost:27017                       ║"
echo "║  Redis:     localhost:6379                        ║"
echo "║  Kafka:     localhost:9092                        ║"
echo "╠════════════════════════════════════════════════════╣"
echo "║  View logs:                                        ║"
echo "║  docker-compose logs -f                           ║"
echo "║                                                    ║"
echo "║  Stop services:                                    ║"
echo "║  docker-compose down                              ║"
echo "╚════════════════════════════════════════════════════╝"

echo ""
echo "Next steps:"
echo "1. Check health: curl http://localhost:5000/health"
echo "2. View backend logs: docker-compose logs -f backend"
echo "3. View frontend logs: docker-compose logs -f frontend"
