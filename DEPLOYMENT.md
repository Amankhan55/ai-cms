# 🚀 AI-CMS Deployment Guide

This guide covers deploying your AI-CMS application to various platforms.

## 📋 Prerequisites

- Git repository set up
- Node.js 18+ installed
- MongoDB database (local or cloud)
- Environment variables configured

## 🔧 Local Development Setup

### 1. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all project dependencies
npm run install:all
```

### 2. Environment Configuration
```bash
cd backend
cp env.example .env
# Edit .env with your configuration
```

### 3. Start Development Servers
```bash
# Start both backend and frontend
npm run dev

# Or start individually
npm run dev:backend    # Backend on port 3000
npm run dev:frontend   # Frontend on port 4200
```

## 🌐 Production Deployment

### Option 1: Heroku Deployment

#### Backend Deployment
1. **Create Heroku App**
   ```bash
   heroku create your-ai-cms-backend
   ```

2. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI=your_mongodb_atlas_uri
   heroku config:set JWT_SECRET=your_jwt_secret
   ```

3. **Deploy Backend**
   ```bash
   cd backend
   git subtree push --prefix backend heroku main
   ```

#### Frontend Deployment
1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Netlify/Vercel**
   - Connect your repository
   - Set build command: `cd frontend && npm run build`
   - Set publish directory: `frontend/dist`

### Option 2: Vercel Deployment

#### Full-Stack Deployment
1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Configure Environment Variables**
   - Set `MONGODB_URI`
   - Set `JWT_SECRET`
   - Set `NODE_ENV=production`

### Option 3: AWS Deployment

#### Backend (EC2)
1. **Launch EC2 Instance**
2. **Install Node.js and PM2**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo npm install -g pm2
   ```

3. **Deploy Code**
   ```bash
   git clone your-repo
   cd ai-cms/backend
   npm install
   pm2 start server.js --name "ai-cms-backend"
   ```

#### Frontend (S3 + CloudFront)
1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Upload to S3**
   ```bash
   aws s3 sync dist/ s3://your-bucket-name
   ```

3. **Configure CloudFront**
   - Set origin to S3 bucket
   - Configure custom error pages for SPA routing

## 🔐 Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-cms
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://yourdomain.com
```

### Frontend (environment.prod.ts)
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-backend-domain.com/api'
};
```

## 📊 Database Setup

### MongoDB Atlas
1. Create cluster
2. Set up database user
3. Configure network access
4. Get connection string
5. Update environment variables

### Local MongoDB
```bash
# Install MongoDB
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Create database
mongosh
use ai-cms
```

## 🚀 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy AI-CMS

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: |
          cd backend
          npm install
          npm run build
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.14
        with:
          heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
          heroku_app_name: "your-app-name"
          heroku_email: "your-email@example.com"

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: |
          cd frontend
          npm install
          npm run build
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2.0
        with:
          publish-dir: './frontend/dist'
          production-branch: main
          github-token: ${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions"
```

## 🔍 Monitoring & Maintenance

### PM2 Process Management
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Restart application
pm2 restart ai-cms-backend

# Update application
pm2 reload ai-cms-backend
```

### Health Checks
- Backend: `GET /api/health`
- Frontend: Angular router health
- Database: MongoDB connection status

## 🆘 Troubleshooting

### Common Issues
1. **CORS Errors**: Check CORS configuration in backend
2. **Database Connection**: Verify MongoDB URI and network access
3. **Build Failures**: Check Node.js version compatibility
4. **Environment Variables**: Ensure all required vars are set

### Debug Commands
```bash
# Check backend logs
npm run dev:backend

# Check frontend build
npm run build

# Test API endpoints
curl http://localhost:3000/api/health

# Check database connection
mongosh "your_connection_string"
```

---

**Happy Deploying! 🚀**
