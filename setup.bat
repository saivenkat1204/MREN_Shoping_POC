@echo off
REM E-Commerce Platform Setup Script for Windows
REM This script sets up the development environment

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║  E-Commerce Platform - Development Setup          ║
echo ╚════════════════════════════════════════════════════╝
echo.

REM Check Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop for Windows.
    pause
    exit /b 1
)
echo ✅ Docker found

REM Check Docker Compose
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed.
    pause
    exit /b 1
)
echo ✅ Docker Compose found

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Node.js is not installed. You may need it for local development.
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo ✅ Node.js !NODE_VERSION! found
)

echo.
echo Setting up environment files...

REM Backend .env
if not exist "backend\.env" (
    copy backend\.env.example backend\.env
    echo ✅ Created backend\.env
) else (
    echo ⚠️  backend\.env already exists
)

REM Frontend .env
if not exist "frontend\.env" (
    copy frontend\.env.example frontend\.env
    echo ✅ Created frontend\.env
) else (
    echo ⚠️  frontend\.env already exists
)

echo.
echo Building Docker images...
call docker-compose build

echo.
echo Starting services...
call docker-compose up -d

echo.
echo Waiting for services to be ready...
timeout /t 10

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║  ✅ Setup Complete!                               ║
echo ╠════════════════════════════════════════════════════╣
echo ║  Frontend:  http://localhost:3000                 ║
echo ║  Backend:   http://localhost:5000                 ║
echo ║  MongoDB:   localhost:27017                       ║
echo ║  Redis:     localhost:6379                        ║
echo ║  Kafka:     localhost:9092                        ║
echo ╠════════════════════════════════════════════════════╣
echo ║  View logs:                                        ║
echo ║  docker-compose logs -f                           ║
echo ║                                                    ║
echo ║  Stop services:                                    ║
echo ║  docker-compose down                              ║
echo ╚════════════════════════════════════════════════════╝

echo.
echo Next steps:
echo 1. Check health: curl http://localhost:5000/health
echo 2. View backend logs: docker-compose logs -f backend
echo 3. View frontend logs: docker-compose logs -f frontend

pause
