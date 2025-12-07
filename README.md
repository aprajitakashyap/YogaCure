# YogaCure - Wellness Management Platform

A comprehensive multi-portal wellness platform for yoga and fitness management with user, trainer, and admin interfaces.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Installation & Setup

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and other settings

# 3. Install frontend dependencies
cd ../frontend
npm install

# 4. Start all portals (Windows)
cd ..
start-all-portals.bat

# Or start individually:
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - User Portal
cd frontend && npm run dev

# Terminal 3 - Admin Portal
cd frontend && vite --config vite.config.admin.ts

# Terminal 4 - Trainer Portal
cd frontend && vite --config vite.config.trainer.ts
```

This will start:
- **Backend API**: http://localhost:5001
- **User Portal**: http://localhost:5173
- **Admin Portal**: http://localhost:5174
- **Trainer Portal**: http://localhost:5175

## 🎯 Portal Architecture

The application uses a **multi-portal architecture** with complete separation:

### 🔐 Portal Isolation
- **Separate Entry Points**: Each portal has its own HTML file and React app
- **Independent Routes**: No route conflicts between portals
- **Token Isolation**: Separate authentication tokens per portal
- **Port-Based**: Each portal runs on a dedicated port

### 📍 Portal Structure
```
Port 5173 → index.html → main.tsx → App.tsx (User Routes)
Port 5174 → admin.html → admin-main.tsx → AdminApp.tsx (Admin Routes)
Port 5175 → trainer.html → trainer-main.tsx → TrainerApp.tsx (Trainer Routes)
```

### ✅ Benefits
- **No Route Conflicts**: Each portal has its own routing
- **Clean URLs**: No /admin or /trainer prefixes needed
- **Refresh Safety**: Refreshing stays within the same portal
- **Better Security**: Role-based portal access
- **Easy Maintenance**: Clear separation of concerns

See [QUICK_PORTAL_REFERENCE.md](./QUICK_PORTAL_REFERENCE.md) for detailed portal information.

## 📚 Documentation

- **[SETUP_AND_RUN.md](./SETUP_AND_RUN.md)** - Complete setup guide
- **[QUICK_PORTAL_REFERENCE.md](./QUICK_PORTAL_REFERENCE.md)** - Portal architecture reference
- **[backend/BACKEND_DOCUMENTATION.md](./backend/BACKEND_DOCUMENTATION.md)** - API documentation

## 🎯 Key Features

### 👤 User Portal (Port 5173)
- **AI-Powered Routine Generation** - Personalized based on health data
- **Yoga Pose Library** - 26+ poses with images and instructions
- **Progress Tracking** - Log workouts, pain levels, and notes
- **Health Profile Management** - Track lifestyle, pain areas, and goals
- **Subscription Plans** - Free and Premium tiers with demo payment

### 👨‍🏫 Trainer Portal (Port 5175)
- **Client Management** - View and manage assigned clients
- **Routine Creation** - Build custom routines for clients
- **Progress Monitoring** - Track client progress and statistics
- **Analytics Dashboard** - Client engagement metrics
- **Routine Management** - Delete routines and cleanup orphaned data

### 🛡️ Admin Portal (Port 5174)
- **User Management** - View, approve, and manage all users
- **User Approval System** - Manual approval for new registrations
- **Email Whitelist** - Auto-approve users from trusted domains
- **Subscription Management** - Approve/reject subscription requests
- **Analytics** - System-wide statistics and insights
- **Routine Oversight** - View all routines across the platform

## 🔐 Authentication & Authorization

### User Approval System
- **Regular Users**: Require admin approval after registration
- **Admins & Trainers**: Auto-approved upon registration
- **Email Whitelist**: Auto-approve users from trusted domains

### Default Accounts
```
Admin:
Email: admin1@gmail.com
Password: [Set during registration]

Trainer:
Email: trainer1@gmail.com
Password: [Set during registration]
```

## 💳 Subscription System

### Demo Payment Mode
- Simulated payment flow for testing
- Admin approval workflow
- No payment gateway required
- Perfect for demos and development

### Plans
- **Free**: 3 routines max, basic features
- **Premium**: Unlimited routines, advanced features

### Payment Flow
1. User selects plan → Demo payment simulation
2. Request sent to admin with "Pending" status
3. Admin reviews in Subscriptions tab
4. Admin approves → User gets premium access

## 🗂️ Project Structure

```
guideline-gateway-full/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── middlewares/    # Auth, validation
│   └── server.js           # Entry point
│
├── frontend/               # React + TypeScript
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API clients
│   │   └── hooks/         # Custom hooks
│   └── vite.config.ts     # Vite configuration
│
└── docs/                  # Documentation
```

## 🔧 Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Email**: Nodemailer
- **Validation**: Custom validators

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **UI Library**: shadcn/ui
- **Styling**: TailwindCSS
- **State Management**: React Hooks
- **Routing**: React Router v6
- **Notifications**: Sonner

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset

### Users
- `GET /api/profiles` - Get user profile
- `PUT /api/profiles` - Update profile
- `GET /api/profiles/health` - Get health data
- `PUT /api/profiles/health` - Update health data

### Routines
- `GET /api/routines` - Get user routines
- `POST /api/routines` - Create routine
- `GET /api/routines/recommendations` - Get AI recommendations
- `DELETE /api/routines/:id` - Delete routine

### Admin
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users/:id/approve` - Approve user
- `GET /api/admin/subscriptions` - Get all subscriptions
- `POST /api/admin/subscriptions/:id/approve` - Approve subscription
- `GET /api/admin/whitelist` - Get email whitelist
- `POST /api/admin/whitelist` - Add domain to whitelist

### Trainer
- `GET /api/trainer/users` - Get assigned clients
- `GET /api/trainer/routines` - Get all routines
- `DELETE /api/trainer/routines/:id` - Delete routine
- `POST /api/trainer/routines/cleanup` - Cleanup orphaned routines

## 🎨 Features in Detail

### 1. User Approval System
Admins control who can access the platform:
- New users register but can't access until approved
- Admins see "Approval Status" column in Users tab
- Click ✅ to approve or ❌ to revoke access
- Admins and trainers are auto-approved

### 2. Email Domain Whitelist
Auto-approve users from trusted organizations:
- Add domains like "company.com" or "university.edu"
- Users with those emails get instant access
- Manage whitelist in Admin Portal → Email Whitelist tab
- Toggle active/inactive status

### 3. Demo Payment System
Test subscriptions without payment gateway:
- User clicks "Upgrade to Premium"
- Simulated payment flow with animations
- Request sent to admin for approval
- Admin approves in Subscriptions tab
- User gets premium access for 1 month

### 4. Routine Generation
AI-powered personalized routines:
- Based on health data (pain, goals, lifestyle)
- Fetches from backend recommendations first
- Falls back to client-side generation
- Includes yoga poses from library
- Customizable difficulty and duration

### 5. Progress Tracking
Comprehensive workout logging:
- Log completion status
- Rate pain level (0-10)
- Track duration in minutes
- Add notes and observations
- View trends and insights

### 6. Trainer Features
Manage clients effectively:
- View all assigned clients
- Create custom routines
- Track client progress
- Delete old routines
- Cleanup orphaned data

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS configuration
- SQL injection prevention (MongoDB)
- XSS protection

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB connection
node backend/verify-env.js

# Check port availability
netstat -ano | findstr :5001
```

### Frontend won't start
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS errors
- Ensure backend is running on port 5001
- Check CORS_ORIGINS in backend/.env
- Restart backend after .env changes

### Database issues
```bash
# Check MongoDB status
mongosh

# Run migrations
node backend/migrate-approve-existing-users.js
node backend/fix-trainer-admin-onboarding.js
```

## 📊 Database Schema

### User
- name, email, password (hashed)
- role: user | trainer | admin
- onboardingCompleted: boolean
- isApproved: boolean
- approvedBy, approvedAt

### Subscription
- user (ref), plan, status
- paymentMethod, transactionId
- paymentStatus, amount
- approvedBy, approvedAt
- startDate, endDate

### Routine
- user (ref), title, description
- exercises[], targetAreas[]
- difficulty, duration
- isActive, schedule

### EmailWhitelist
- domain, description
- addedBy (ref), isActive
- createdAt

## 🚀 Deployment

### Backend
```bash
# Set environment variables
NODE_ENV=production
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key

# Start server
npm start
```

### Frontend
```bash
# Build for production
npm run build

# Preview build
npm run preview
```

## 📝 Environment Variables

### Backend (.env)
```env
MONGO_URI=mongodb://localhost:27017/yogacure
JWT_SECRET=your_secret_key
PORT=5001
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASS=your_password
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5001/api
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For issues and questions:
- Review [SETUP_AND_RUN.md](./SETUP_AND_RUN.md)
- Check [QUICK_START.md](./QUICK_START.md)
- Open an issue on GitHub

## 🎉 Acknowledgments

- shadcn/ui for beautiful components
- Unsplash for yoga pose images
- MongoDB for database
- React team for amazing framework

---

**Version**: 2.0.0  
**Last Updated**: December 2025  
**Status**: Production Ready (Demo Mode)
