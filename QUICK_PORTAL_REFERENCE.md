# Quick Portal Reference Card

## 🚀 Starting the Portals

### Option 1: Individual Terminals
```bash
# Terminal 1 - Backend
cd guideline-gateway-full/backend
npm run dev

# Terminal 2 - User Portal
cd guideline-gateway-full/frontend
npm run dev

# Terminal 3 - Admin Portal
cd guideline-gateway-full/frontend
vite --config vite.config.admin.ts

# Terminal 4 - Trainer Portal
cd guideline-gateway-full/frontend
vite --config vite.config.trainer.ts
```

### Option 2: Batch Script (Windows)
```bash
cd guideline-gateway-full
start-all-portals.bat
```

## 🌐 Portal URLs

| Portal | Port | URL | Login URL |
|--------|------|-----|-----------|
| **User** | 5173 | http://localhost:5173 | http://localhost:5173/auth |
| **Admin** | 5174 | http://localhost:5174 | http://localhost:5174/login |
| **Trainer** | 5175 | http://localhost:5175 | http://localhost:5175/login |

## 📁 Portal Files

| Portal | HTML | Entry | App | Routes |
|--------|------|-------|-----|--------|
| **User** | `index.html` | `main.tsx` | `App.tsx` | User routes only |
| **Admin** | `admin.html` | `admin-main.tsx` | `AdminApp.tsx` | Admin routes only |
| **Trainer** | `trainer.html` | `trainer-main.tsx` | `TrainerApp.tsx` | Trainer routes only |

## 🔐 Authentication Tokens

| Portal | Token Key | Storage |
|--------|-----------|---------|
| **User** | `auth_token_user` | sessionStorage |
| **Admin** | `auth_token_admin` | sessionStorage |
| **Trainer** | `auth_token_trainer` | sessionStorage |

## 🛣️ Route Structure

### User Portal Routes (Port 5173)
```
/                    → Landing page
/auth                → Login/Register
/dashboard           → User dashboard
/onboarding          → Onboarding flow
/routines            → Routines list
/routines/new        → Create routine
/routines/:id        → Routine details
/routines/:id/edit   → Edit routine
/progress            → Progress tracking
/progress/new        → Log progress
/profile             → User profile
/health              → Health data
/subscription        → Subscription management
/insights            → Progress insights
/poses               → Yoga pose library
/reset-password      → Password reset
```

### Admin Portal Routes (Port 5174)
```
/                    → Admin dashboard
/login               → Admin login
/dashboard           → Admin dashboard
/users/:id           → User details
/analytics           → Analytics
```

### Trainer Portal Routes (Port 5175)
```
/                    → Trainer dashboard
/login               → Trainer login
/dashboard           → Trainer dashboard
/users               → Client list
/users/:id           → Client details
/routines            → Routine management
/routines/new        → Create routine
/routines/:id/edit   → Edit routine
/progress            → Progress tracking
/analytics           → Analytics
```

## 🎯 Key Rules

### ✅ DO
- Access each portal on its designated port
- Use relative paths without /admin or /trainer prefixes
- Add new admin routes to `AdminApp.tsx`
- Add new trainer routes to `TrainerApp.tsx`
- Add new user routes to `App.tsx`

### ❌ DON'T
- Don't add admin/trainer routes to `App.tsx`
- Don't use /admin or /trainer prefixes in routes
- Don't expect tokens to work across portals
- Don't try to navigate between portals programmatically

## 🔧 Troubleshooting

### Problem: 404 Not Found
**Solution**: Make sure you're on the correct port for that route

### Problem: Not logged in after refresh
**Solution**: Check you're using the correct portal URL

### Problem: Wrong portal loads
**Solution**: Clear browser cache and access the correct port

### Problem: Authentication fails
**Solution**: Use the correct login page for each portal:
- User: `/auth`
- Admin: `/login`
- Trainer: `/login`

## 📝 Adding New Routes

### To User Portal
1. Open `src/App.tsx`
2. Import your component
3. Add route to `<Routes>` section
4. Use relative path (e.g., `/my-new-route`)

### To Admin Portal
1. Open `src/AdminApp.tsx`
2. Import your component
3. Add route to `<Routes>` section
4. Use relative path (e.g., `/my-new-route`)
5. Wrap with `<AdminProtectedRoute>` if needed

### To Trainer Portal
1. Open `src/TrainerApp.tsx`
2. Import your component
3. Add route to `<Routes>` section
4. Use relative path (e.g., `/my-new-route`)
5. Wrap with `<TrainerProtectedRoute>` if needed

## 🎨 Layout Components

| Portal | Layout Component | Used In |
|--------|-----------------|---------|
| **User** | None (custom per page) | User pages |
| **Admin** | `<AdminLayout>` | All admin pages |
| **Trainer** | `<TrainerLayout>` | All trainer pages |

## 🔒 Protected Route Components

| Portal | Component | Purpose |
|--------|-----------|---------|
| **User** | `<ProtectedRoute>` | Requires user authentication |
| **Admin** | `<AdminProtectedRoute>` | Requires admin role |
| **Trainer** | `<TrainerProtectedRoute>` | Requires trainer role |

## 📊 Backend API

All portals connect to the same backend:
- **URL**: `http://localhost:5001/api`
- **Configured in**: `frontend/.env`
- **Variable**: `VITE_API_URL`

## ✨ Portal Separation Benefits

✅ **No Route Conflicts** - Each portal has its own routes  
✅ **Clean URLs** - No confusing prefixes  
✅ **Token Isolation** - Separate authentication per portal  
✅ **Refresh Safety** - Stays in same portal after refresh  
✅ **Easy Maintenance** - Clear separation of concerns  
✅ **Better Security** - Role-based portal access  

---

**Last Updated**: Portal separation completed and verified  
**Status**: ✅ All portals working independently
