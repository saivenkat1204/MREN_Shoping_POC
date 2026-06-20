# Production Deployment Checklist

## Pre-Deployment

### Code Quality
- [ ] All tests passing
- [ ] No console errors/warnings
- [ ] Code linting passed
- [ ] Security vulnerabilities scanned
- [ ] Performance benchmarked
- [ ] Load testing completed

### Backend Preparation
- [ ] Environment variables configured
- [ ] Database migrations prepared
- [ ] SSL certificates ready
- [ ] Logging configured
- [ ] Monitoring setup
- [ ] Backup strategy defined

### Frontend Preparation
- [ ] Production build tested
- [ ] Bundle size optimized
- [ ] CDN configuration ready
- [ ] Cache headers configured
- [ ] SEO optimized
- [ ] Analytics configured

## Deployment Steps

### 1. Database
```bash
# Backup current database
mongodump --uri "mongodb://..." --out backup_$(date +%Y%m%d)

# Run migrations if needed
npm run migrate
```

### 2. Backend
```bash
# Build and push image
docker build -t registry/backend:v1.0 ./backend
docker push registry/backend:v1.0

# Deploy (using your platform)
kubectl apply -f k8s/backend.yaml  # For Kubernetes
# OR
docker pull registry/backend:v1.0 && docker run ...
```

### 3. Frontend
```bash
# Build
npm run build

# Push to CDN
aws s3 sync dist/ s3://bucket/

# Invalidate cache
aws cloudfront create-invalidation --distribution-id ID --paths "/*"
```

### 4. Post-Deployment Verification
- [ ] Health check passes
- [ ] API endpoints responding
- [ ] Database accessible
- [ ] Cache working
- [ ] Message queue functional
- [ ] Email service working
- [ ] Payment gateway connected
- [ ] Monitoring active

## Rollback Plan

If deployment fails:

```bash
# Rollback to previous version
docker pull registry/backend:v0.9
docker stop ecommerce-backend
docker run -d --name ecommerce-backend registry/backend:v0.9

# Revert database if needed
mongorestore backup_20240101
```

## Monitoring Post-Deployment

### Key Metrics
- API response time < 200ms
- Error rate < 0.1%
- Database queries < 100ms
- Memory usage < 80%
- CPU usage < 75%
- Successful request rate > 99%

### Alerts Setup
- High error rate
- Slow response time
- Database connection errors
- Out of memory
- Disk space critical
- Payment failures

## Performance Optimization

After deployment:
1. Monitor real user metrics
2. Optimize slow endpoints
3. Adjust cache TTLs
4. Fine-tune database indexes
5. Scale services if needed
