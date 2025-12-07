# YogaCure - Complete Setup & Running Guide

**Version:** 2.0  
**Last Updated:** December 2024  
**Status:** Production Ready

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Detailed Setup](#detailed-setup)
4. [Running the Application](#running-the-application)
5. [Feature-Specific Setup](#feature-specific-setup)
6. [Troubleshooting](#troubleshooting)
7. [Production Deployment](#production-deployment)

---

## 🎯 Prerequisites

Before you begin, ensure you have:

### Required Software
- **Node.js** (v18.x or higher) - [Download](https://nodejs.org/)
- **npm** (v9.x or higher) - Comes with Node.js
- **MongoDB** (v6.0 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)

### Verify Installations
```bash
node --version    # Should be v18.x or higher
npm --version     # Should be 9.x or higher
mongod --version  # Should be 6.0 or higher
git --version     # Any recent version
```

---

## 🚀 Quick Start

> **⚠️ IMPORTANT**: This application has 3 separate portals (User, Admin, Trainer) that run on different ports (5173, 5174, 5175).

### 1. Clone & Install
```bash
# Clone the repository
git clone <your-repository-url>
cd guideline-gateway-full

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
MONGO_URI=mongodb://localhost:27017/yogacure
JWT_SECRET=your-super-secret-jwt-key-change-this-min-32-chars
PORT=5001
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:8080
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5001/api
```

### 3. Start MongoDB
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 4. Run Development Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - User Portal
cd frontend
npm run dev
```

### 5. Access Application
- **User Portal**: http://localhost:5173
- **Admin Portal**: http://localhost:5174
- **Trainer Portal**: http://localhost:5175
- **Backend API**: http://localhost:5001
- **API Health**: http://localhost:5001/api/health

---

## 📖 Detailed Setup

### Step 1: MongoDB Setup

#### Option A: Local MongoDB
1. **Install MongoDB Community Edition**
   - Windows: Use MSI installer
   - macOS: `brew install mongodb-community`
   - Linux: Follow [official guide](https://docs.mongodb.com/manual/administration/install-on-linux/)

2. **Start MongoDB Service**
   ```bash
   # Windows
   net start MongoDB
   
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   sudo systemctl enable mongod  # Auto-start on boot
   ```

3. **Verify MongoDB is Running**
   ```bash
   mongosh
   # You should see: "Current Mongosh Log ID: ..."
   # Type: exit
   ```

#### Option B: MongoDB Atlas (Cloud)
1. Create free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier available)
3. Create database user
4. Whitelist your IP address
5. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/yogacure`
6. Use this in your `backend/.env` file

### Step 2: Backend Configuration

1. **Create Environment File**
   ```bash
   cd backend
   # Windows
   type nul > .env
   # macOS/Linux
   touch .env
   ```

2. **Configure Backend** (`backend/.env`):
   ```env
   # Database Connection
   MONGO_URI=mongodb://localhost:27017/yogacure
   # For MongoDB Atlas:
   # MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/yogacure

   # JWT Secret (REQUIRED - Generate a strong secret)
   # Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   JWT_SECRET=1a0c5d6b5c184469307e2f60968d9676a949454dafaeeea4866203c47bc51493

   # Server Configuration
   PORT=5001
   NODE_ENV=development

   # CORS Origins (Include ALL portal URLs)
   CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:8080

   # Frontend URL (for email links)
   FRONTEND_URL=http://localhost:5173

   # Email Service (OPTIONAL - for password reset and reminders)
   # Leave empty if you don't need email functionality
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password

   # Kaggle Yoga Poses Dataset (OPTIONAL)
   # If provided, fetches poses from Kaggle dataset
   # Otherwise uses comprehensive default database (25+ poses)
   KAGGLE_YOGA_POSES_URL=https://your-kaggle-dataset-url.json

   # Razorpay Payment Gateway (OPTIONAL - for payment processing)
   # Get your keys from: https://dashboard.razorpay.com/app/keys
   # RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   # RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

### Step 3: Frontend Configuration

1. **Create Environment File**
   ```bash
   cd frontend
   # Windows
   type nul > .env
   # macOS/Linux
   touch .env
   ```

2. **Configure Frontend** (`frontend/.env`):
   ```env
   # Backend API URL
   VITE_API_URL=http://localhost:5001/api
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

---

## 🎮 Running the Application

> **⚠️ CRITICAL**: To access Admin (5174) and Trainer (5175) portals, you MUST run all portals simultaneously using the start script.

### Development Mode

#### Option 1: Run All Portals Together (RECOMMENDED)

**Using Batch Script (Windows):**
```bash
# From guideline-gateway-full directory
start-all-portals.bat
```

**Using npm:**
```bash
cd frontend
npm run dev:all-portals
```

This starts:
- ✅ Backend API on http://localhost:5001
- ✅ User portal on http://localhost:5173
- ✅ Admin portal on http://localhost:5174
- ✅ Trainer portal on http://localhost:5175

#### Option 2: Run Servers Separately (Advanced)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend running on http://localhost:5001

**Terminal 2 - User Portal:**
```bash
cd frontend
npm run dev:frontend
```
✅ User portal running on http://localhost:5173

**Terminal 3 - Admin Portal:**
```bash
cd frontend
npm run dev:admin
```
✅ Admin portal running on http://localhost:5174

**Terminal 4 - Trainer Portal:**
```bash
cd frontend
npm run dev:trainer
```
✅ Trainer portal running on http://localhost:5175

> **Note**: If you don't run all portals, visiting localhost:5174 or localhost:5175 may show incorrect content.

### Production Mode

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Deploy the dist/ folder to your hosting service
```

---

## 🎯 Feature-Specific Setup

### 1. Email Service (Optional)

**Required for:**
- Password reset functionality
- Subscription confirmations
- Routine reminders
- Progress reminders

**Setup:**
1. Get SMTP credentials (Gmail, SendGrid, etc.)
2. For Gmail:
   - Enable 2-factor authentication
   - Generate App Password
   - Use App Password in `SMTP_PASS`
3. Add to `backend/.env`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

**Without Email Service:**
- App works normally
- Password reset won't work
- Email reminders won't be sent
- Subscription emails won't be sent

### 2. Yoga Poses Library

**Default Setup (No Configuration Needed):**
- Uses built-in database of 25+ yoga poses
- Includes beginner, intermediate, and advanced poses
- Works out of the box

**Kaggle Dataset Integration (Optional):**
1. Get Kaggle dataset URL (JSON format)
2. Add to `backend/.env`:
   ```env
   KAGGLE_YOGA_POSES_URL=https://your-kaggle-dataset-url.json
   ```
3. Restart backend server
4. Poses will be fetched from Kaggle with 24-hour caching

**Seed Database (Optional):**
```bash
cd backend
npm run seed:yoga
```
This populates MongoDB with 17 yoga poses for persistence.

### 3. Subscription & Payments

**Demo Mode (Current - No Setup Needed):**
- Subscriptions work without payment
- Users can activate/cancel subscriptions instantly
- Perfect for prototypes and testing
- No payment gateway fees

**Production Mode with Razorpay (Optional):**
1. Sign up at [Razorpay](https://dashboard.razorpay.com/)
2. Get API keys (Test/Live)
3. Add to `backend/.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
   ```
4. Follow `PAYMENT_INTEGRATION_GUIDE.md` for full integration

### 4. Admin & Trainer Portals

**Multi-Portal Architecture:**
- **User Portal** (5173): Main user interface
- **Admin Portal** (5174): Admin management (separate port)
- **Trainer Portal** (5175): Trainer management (separate port)

**Creating Admin Account:**
1. Navigate to http://localhost:5174/login
2. Click "Sign Up" tab
3. Fill in registration form
4. Click "Create Admin Account"
5. Automatically redirected to admin dashboard

**Creating Trainer Account:**
1. Navigate to http://localhost:5175/login
2. Click "Sign Up" tab
3. Fill in registration form
4. Click "Create Trainer Account"
5. Automatically redirected to trainer dashboard

**Via API:**
```bash
# Admin
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@example.com","password":"admin123","role":"admin"}'

# Trainer
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Trainer User","email":"trainer@example.com","password":"trainer123","role":"trainer"}'
```

### 5. Scheduled Jobs (Automatic)

**Cron Jobs Running:**
- **Routine Reminders**: Every hour
- **Progress Reminders**: Daily at 9 AM
- **Subscription Expiration**: Daily at midnight
- **Auto-Renewal Check**: Daily at 1 AM

**No configuration needed** - Jobs start automatically with backend server.

---

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Error:** `MongoDB connection error`

**Solutions:**
1. Verify MongoDB is running:
   ```bash
   mongosh
   ```
2. Check `MONGO_URI` in `backend/.env`
3. For MongoDB Atlas:
   - Verify IP is whitelisted
   - Check username/password
   - Ensure database user has permissions
4. Check firewall settings

### Port Already in Use

**Error:** `Port 5001 is already in use`

**Solutions:**
1. Change port in `backend/.env`:
   ```env
   PORT=5002
   ```
2. Update frontend `.env`:
   ```env
   VITE_API_URL=http://localhost:5002/api
   ```
3. Or kill the process:
   ```bash
   # Windows
   netstat -ano | findstr :5001
   taskkill /PID <PID> /F
   
   # macOS/Linux
   lsof -i :5001
   kill -9 <PID>
   ```

### Module Not Found Errors

**Error:** `Cannot find module '...'`

**Solution:**
```bash
# Delete node_modules and reinstall
cd backend  # or frontend
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors

**Error:** `Access blocked by CORS policy`

**Solutions:**
1. Ensure `CORS_ORIGINS` in `backend/.env` includes your frontend URL
2. Include ALL portal URLs:
   ```env
   CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175
   ```
3. Restart backend server after changing `.env`

### JWT Token Errors

**Error:** `Invalid token` or `Token expired`

**Solutions:**
1. Clear browser localStorage:
   ```javascript
   localStorage.clear()
   ```
2. Re-login to get new token
3. Verify `JWT_SECRET` in `backend/.env` hasn't changed
4. Check token hasn't expired (7-day expiration)

### Email Not Sending

**Issue:** Password reset or reminders not working

**Solutions:**
1. Verify SMTP credentials in `backend/.env`
2. For Gmail:
   - Enable 2-factor authentication
   - Use App Password, not regular password
3. Check backend console for email errors
4. Test with `backend/test-email.js` if available

### Yoga Poses Not Loading

**Issue:** Pose library shows no poses

**Solutions:**
1. Check backend console for errors
2. Verify backend is running
3. Default poses should work without configuration
4. If using Kaggle URL, verify it's accessible
5. Try seeding database: `npm run seed:yoga`

---

## 🚀 Production Deployment

### Backend Deployment

1. **Environment Variables:**
   ```env
   NODE_ENV=production
   MONGO_URI=<production-mongodb-url>
   JWT_SECRET=<strong-random-secret>
   CORS_ORIGINS=<production-frontend-urls>
   PORT=5001
   ```

2. **Security Checklist:**
   - ✅ Use strong JWT_SECRET (32+ characters)
   - ✅ Use MongoDB Atlas or managed MongoDB
   - ✅ Set proper CORS_ORIGINS
   - ✅ Enable HTTPS
   - ✅ Use environment variables (never commit `.env`)
   - ✅ Set up monitoring and logging

3. **Process Manager:**
   ```bash
   # Using PM2
   npm install -g pm2
   pm2 start server.js --name yogacure-backend
   pm2 startup
   pm2 save
   ```

### Frontend Deployment

1. **Build:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy `dist/` folder to:**
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Your hosting service

3. **Update Environment:**
   ```env
   VITE_API_URL=https://your-backend-api.com/api
   ```

### Database Backup

```bash
# Backup
mongodump --uri="mongodb://localhost:27017/yogacure" --out=./backup

# Restore
mongorestore --uri="mongodb://localhost:27017/yogacure" ./backup/yogacure
```

---

## 📚 Additional Resources

### Documentation
- **[README.md](./README.md)** - Project overview
- **[PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)** - Complete feature list
- **[docs/SETUP_GUIDE.md](./docs/SETUP_GUIDE.md)** - Detailed setup guide
- **[docs/QUICK_REFERENCE.md](./docs/QUICK_REFERENCE.md)** - Quick commands
- **[PAYMENT_INTEGRATION_GUIDE.md](./PAYMENT_INTEGRATION_GUIDE.md)** - Razorpay integration
- **[backend/BACKEND_DOCUMENTATION.md](./backend/BACKEND_DOCUMENTATION.md)** - API documentation
- **[backend/YOGA_POSES_SETUP.md](./backend/YOGA_POSES_SETUP.md)** - Yoga poses API
- **[frontend/PORTALS.md](./frontend/PORTALS.md)** - Multi-portal architecture

### Tools
- **MongoDB Compass** - GUI for MongoDB
- **Postman** - API testing
- **VS Code** - Recommended IDE

### Support
- Check documentation first
- Review error messages in console
- Verify environment variables
- Check MongoDB connection
- Ensure all ports are available

---

## ✅ Verification Checklist

After setup, verify:

- [ ] MongoDB is running and accessible
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can access http://localhost:5173
- [ ] Can register a new user
- [ ] Can login successfully
- [ ] Can complete onboarding
- [ ] Can create a routine
- [ ] Can log progress
- [ ] Admin portal accessible at http://localhost:5174
- [ ] Trainer portal accessible at http://localhost:5175
- [ ] API health check returns OK: http://localhost:5001/api/health

---

## 🎉 You're All Set!

Your YogaCure application is now ready to use. Start by:
1. Creating a user account
2. Completing the onboarding flow
3. Creating your first routine
4. Logging your progress
5. Exploring the yoga pose library

For questions or issues, refer to the documentation or check the troubleshooting section.

**Happy coding! 🧘‍♀️**
