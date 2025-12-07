# Portal Configuration

This application now runs on separate ports for different user types:

## Ports

- **User Portal**: `http://localhost:5173` (default)
- **Admin Portal**: `http://localhost:5174`
- **Trainer Portal**: `http://localhost:5175`

## Running the Portals

### Run All Portals (Recommended for Development)

```bash
npm run dev:all-portals
```

This will start:
- Backend API on port 5000
- User portal on port 5173
- Admin portal on port 5174
- Trainer portal on port 5175

### Run Individual Portals

```bash
# User Portal (default)
npm run dev:frontend

# Admin Portal
npm run dev:admin

# Trainer Portal
npm run dev:trainer

# Backend only
npm run dev:backend
```

### Run User Portal + Backend (Default)

```bash
npm run dev
# or
npm run dev:all
```

## Building for Production

```bash
# Build all portals
npm run build

# Build individual portals
npm run build:admin
npm run build:trainer
```

## Portal Routes

### Admin Portal (Port 5174)
- `/login` - Admin login
- `/dashboard` - Admin dashboard
- `/users/:id` - User details
- `/analytics` - Analytics page

Legacy routes (`/admin/*`) are automatically redirected to the new routes.

### Trainer Portal (Port 5175)
- `/login` - Trainer login
- `/dashboard` - Trainer dashboard
- `/users` - List of users
- `/users/:id` - User details
- `/routines` - List of routines
- `/routines/new` - Create new routine
- `/routines/:id/edit` - Edit routine
- `/progress` - Progress tracking
- `/analytics` - Analytics page

Legacy routes (`/trainer/*`) are automatically redirected to the new routes.

### User Portal (Port 5173)
- All user-facing routes remain the same
- Admin and trainer routes are still accessible for backward compatibility

## Notes

- Each portal has its own entry point and App component
- All portals share the same backend API
- Authentication tokens are shared across portals (same localStorage)
- Legacy routes are supported for backward compatibility
- Admin portal runs on port 5174 for better isolation
- Trainer portal runs on port 5175 for better isolation
- User portal remains on default port 5173

## Additional Features

### Subscription Management
- Expenses and Settlements are premium features
- Users without active subscription see upgrade prompts
- Subscription status displayed on dashboard

### Yoga Poses API
- Integrated with Kaggle dataset support
- Comprehensive default database (25+ poses)
- Available at `/api/yoga-poses` endpoint
- Used in routine generation feature

