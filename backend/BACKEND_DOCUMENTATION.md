# Backend Documentation - YogaCure API

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Project Structure](#project-structure)
4. [Database Models](#database-models)
5. [API Endpoints](#api-endpoints)
6. [Authentication & Authorization](#authentication--authorization)
7. [Middleware](#middleware)
8. [Security Features](#security-features)
9. [Error Handling](#error-handling)
10. [Configuration](#configuration)

---

## Project Overview

**YogaCure Backend** is a RESTful API built with Node.js and Express.js, designed to support a personalized wellness and yoga platform. The backend provides comprehensive features for user management, profile management, routine tracking, progress monitoring, and administrative functions.

### Key Features
- User authentication and authorization
- User profile and health data management
- Custom routine creation and management
- Progress tracking and statistics
- Admin dashboard and user management
- Group-based expense sharing (legacy feature)
- Settlement tracking (legacy feature)

---

## Architecture & Tech Stack

### Core Technologies
- **Runtime**: Node.js
- **Framework**: Express.js 4.18.2
- **Database**: MongoDB with Mongoose 7.0.0
- **Authentication**: 
  - JWT (JSON Web Tokens) using jsonwebtoken (default)
  - Server-side sessions with cookies (optional, see SESSION_IMPLEMENTATION_GUIDE.md)
- **Password Hashing**: bcryptjs 2.4.3

### Additional Dependencies
- **CORS**: Cross-origin resource sharing support
- **Morgan**: HTTP request logger
- **Express Status Monitor**: Real-time server monitoring
- **Express Validator**: Request validation
- **Express Rate Limit**: API rate limiting
- **Express Async Errors**: Async error handling
- **Dotenv**: Environment variable management
- **Axios**: HTTP client for fetching external data (Kaggle datasets)
- **Express Session**: Server-side session management (optional)
- **Connect Mongo**: MongoDB session store (optional)

---

## Project Structure

```
backend/
├── server.js                 # Main application entry point
├── package.json              # Dependencies and scripts
├── src/
│   ├── controllers/          # Request handlers
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── expenseController.js
│   │   ├── groupController.js
│   │   ├── profileController.js
│   │   ├── progressController.js
│   │   ├── routineController.js
│   │   └── settlementController.js
│   ├── middlewares/          # Custom middleware
│   │   ├── auth.js           # Authentication & authorization
│   │   ├── session.js        # Session configuration (optional)
│   │   ├── objectIdValidation.js # ObjectId validation
│   │   ├── rateLimiter.js    # Rate limiting
│   │   └── validation.js     # Request validation
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Profile.js
│   │   ├── HealthData.js
│   │   ├── Routine.js
│   │   ├── Progress.js
│   │   ├── Group.js
│   │   ├── Expense.js
│   │   └── Settlement.js
│   ├── routes/               # API route definitions
│   │   ├── index.js          # Main router
│   │   ├── auth.js
│   │   ├── profiles.js
│   │   ├── routines.js
│   │   ├── progress.js
│   │   ├── admin.js
│   │   ├── users.js
│   │   ├── groups.js
│   │   ├── expenses.js
│   │   └── settlements.js
│   └── utils/                # Utility functions
│       ├── token.js          # JWT token management
│       └── validation.js     # Input validation utilities
```

---

## Database Models

### User Model
**Schema**: `User`
- `name` (String, required): User's full name
- `email` (String, required, unique): User's email address (lowercase, trimmed)
- `password` (String, required, min 6 chars): Hashed password (not selected by default)
- `role` (String, enum: ['admin', 'user'], default: 'user'): User role
- `onboardingCompleted` (Boolean, default: false): Onboarding status
- `createdAt` (Date): Account creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**: `email`, `role`
**Methods**: `comparePassword(candidate)` - Compare password with hash
**Hooks**: Pre-save hook hashes password and updates `updatedAt`

### Profile Model
**Schema**: `Profile`
- `user` (ObjectId, ref: 'User', required, unique): Reference to user
- `age` (Number, min: 1, max: 120): User's age
- `sex` (String, enum: ['male', 'female', 'other', 'prefer-not-to-say']): Gender
- `height_cm` (Number, min: 50, max: 300): Height in centimeters
- `weight_kg` (Number, min: 10, max: 500): Weight in kilograms
- `occupation` (String): User's occupation
- `createdAt` (Date): Profile creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**: `user`

### HealthData Model
**Schema**: `HealthData`
- `user` (ObjectId, ref: 'User', required, unique): Reference to user
- `lifestyle` (Object):
  - `activityLevel` (String, enum: ['sedentary', 'light', 'moderate', 'active', 'very-active'])
  - `exerciseFrequency` (String, enum: ['never', 'rarely', '1-2/week', '3-4/week', '5+/week'])
  - `sleepHours` (Number, min: 0, max: 24)
  - `stressLevel` (String, enum: ['low', 'moderate', 'high', 'very-high'])
- `medical` (Object):
  - `conditions` (Array of Strings): Medical conditions
  - `medications` (Array of Strings): Current medications
  - `surgeries` (Array of Strings): Past surgeries
  - `injuries` (Array of Strings): Past injuries
- `pain` (Object):
  - `areas` (Array of Strings): Pain areas
  - `intensity` (String, enum: ['none', 'mild', 'moderate', 'severe'])
  - `frequency` (String, enum: ['never', 'occasional', 'frequent', 'constant'])
- `goals` (Object):
  - `primary` (Array of Strings): Primary goals
  - `secondary` (Array of Strings): Secondary goals
  - `preferences` (Array of Strings): Preferences
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**: `user`

### Routine Model
**Schema**: `Routine`
- `user` (ObjectId, ref: 'User', required): Reference to user
- `title` (String, required): Routine title
- `description` (String): Routine description
- `exercises` (Array of Objects):
  - `name` (String, required): Exercise name
  - `type` (String, enum: ['yoga', 'exercise', 'stretch', 'meditation'])
  - `duration` (Number): Duration in minutes
  - `instructions` (String): Exercise instructions
  - `difficulty` (String, enum: ['beginner', 'intermediate', 'advanced'])
- `targetAreas` (Array of Strings): Target body areas
- `difficulty` (String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner')
- `duration` (Number): Total duration in minutes
- `isActive` (Boolean, default: true): Active status
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**: `user`, `isActive`

### Progress Model
**Schema**: `Progress`
- `user` (ObjectId, ref: 'User', required): Reference to user
- `routine` (ObjectId, ref: 'Routine'): Associated routine (optional)
- `date` (Date, required, default: now): Progress date
- `completed` (Boolean, default: false): Completion status
- `painLevel` (Number, min: 0, max: 10): Pain level rating
- `notes` (String): Additional notes
- `duration` (Number): Actual duration in minutes
- `exercisesCompleted` (Number, default: 0): Number of exercises completed
- `createdAt` (Date): Creation timestamp

**Indexes**: `user` + `date` (descending), `routine`

### Group Model (Legacy)
**Schema**: `Group`
- `name` (String, required): Group name
- `description` (String): Group description
- `members` (Array of ObjectIds, ref: 'User'): Group members
- `createdBy` (ObjectId, ref: 'User', required): Creator reference
- `createdAt` (Date): Creation timestamp

### Expense Model (Legacy)
**Schema**: `Expense`
- `title` (String, required): Expense title
- `amount` (Number, required): Expense amount
- `paidBy` (ObjectId, ref: 'User', required): User who paid
- `group` (ObjectId, ref: 'Group'): Associated group (optional)
- `participants` (Array of ObjectIds, ref: 'User'): Expense participants
- `createdAt` (Date): Creation timestamp

### Settlement Model (Legacy)
**Schema**: `Settlement`
- `from` (ObjectId, ref: 'User', required): User paying
- `to` (ObjectId, ref: 'User', required): User receiving
- `amount` (Number, required): Settlement amount
- `group` (ObjectId, ref: 'Group'): Associated group (optional)
- `createdAt` (Date): Creation timestamp

---

## API Endpoints

### Base URL
All API endpoints are prefixed with `/api`

### Health Check
- **GET** `/api/health`
  - Returns server status and database connection status
  - No authentication required
  - Response: `{ status: 'ok', timestamp: ISO string, database: 'connected'|'disconnected' }`

---

### Authentication Endpoints

**Base Path**: `/api/auth`

#### Register
- **POST** `/api/auth/register`
  - **Rate Limit**: 5 requests per 15 minutes
  - **Validation**: 
    - `name`: Required, trimmed, not empty
    - `email`: Required, valid email format
    - `password`: Required, minimum 6 characters
    - `role`: Optional, must be 'admin', 'trainer', or 'user' (default: 'user')
  - **Note**: Admin and trainer accounts can be created via dedicated UI portals:
    - Admin: `/admin/login` (Sign Up tab)
    - Trainer: `/trainer/login` (Sign Up tab)
    - Both portals automatically assign the correct role during signup
  - **Request Body**:
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123",
      "role": "user"
    }
    ```
  - **Response** (201):
    ```json
    {
      "user": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "onboardingCompleted": false
      },
      "token": "jwt_token"
    }
    ```

#### Login
- **POST** `/api/auth/login`
  - **Rate Limit**: 5 requests per 15 minutes
  - **Validation**:
    - `email`: Required, valid email format
    - `password`: Required, not empty
  - **Request Body**:
    ```json
    {
      "email": "john@example.com",
      "password": "password123"
    }
    ```
  - **Response** (200):
    ```json
    {
      "user": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "onboardingCompleted": false
      },
      "token": "jwt_token",
      "sessionId": "session_id" // If sessions are enabled
    }
    ```
  - **Note**: If sessions are enabled, a secure httpOnly cookie is also set

#### Logout
- **POST** `/api/auth/logout`
  - **Authentication**: Required (session-based)
  - **Description**: Destroys the current session and clears session cookie
  - **Response** (200):
    ```json
    {
      "message": "Logged out successfully"
    }
    ```
  - **Note**: Only available when sessions are implemented

#### Get Session Info
- **GET** `/api/auth/session`
  - **Authentication**: Optional
  - **Description**: Returns current session information
  - **Response** (200):
    ```json
    {
      "authenticated": true,
      "userId": "user_id",
      "role": "user",
      "email": "john@example.com",
      "name": "John Doe",
      "onboardingCompleted": false,
      "sessionId": "session_id"
    }
    ```
  - **Note**: Only available when sessions are implemented

---

### Profile Endpoints

**Base Path**: `/api/profiles`  
**Authentication**: Required (all routes)

#### Get Profile
- **GET** `/api/profiles`
  - Returns user's profile, creates one if it doesn't exist
  - **Response** (200): Profile object

#### Update Profile
- **PUT** `/api/profiles`
  - Updates user profile fields
  - **Request Body** (all fields optional):
    ```json
    {
      "age": 30,
      "sex": "male",
      "height_cm": 175,
      "weight_kg": 70,
      "occupation": "Developer"
    }
    ```
  - **Response** (200): Updated profile object

#### Get Health Data
- **GET** `/api/profiles/health`
  - Returns user's health data, creates one if it doesn't exist
  - **Response** (200): HealthData object

#### Update Health Data
- **PUT** `/api/profiles/health`
  - Updates health data (partial updates supported)
  - **Request Body** (all fields optional):
    ```json
    {
      "lifestyle": {
        "activityLevel": "moderate",
        "exerciseFrequency": "3-4/week",
        "sleepHours": 7,
        "stressLevel": "moderate"
      },
      "medical": {
        "conditions": ["Hypertension"],
        "medications": ["Aspirin"],
        "surgeries": [],
        "injuries": []
      },
      "pain": {
        "areas": ["Lower back"],
        "intensity": "moderate",
        "frequency": "frequent"
      },
      "goals": {
        "primary": ["Reduce back pain"],
        "secondary": ["Improve flexibility"],
        "preferences": ["Yoga", "Stretching"]
      }
    }
    ```
  - **Response** (200): Updated HealthData object

#### Complete Onboarding
- **POST** `/api/profiles/complete-onboarding`
  - Marks user's onboarding as completed
  - Generates new JWT token with updated onboarding status
  - **Response** (200):
    ```json
    {
      "message": "Onboarding completed successfully",
      "user": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "onboardingCompleted": true
      },
      "token": "new_jwt_token"
    }
    ```

---

### Routine Endpoints

**Base Path**: `/api/routines`  
**Authentication**: Required (all routes)

#### Get All Routines
- **GET** `/api/routines`
  - Returns all routines for the authenticated user
  - **Query Parameters**:
    - `isActive` (optional): Filter by active status ('true' or 'false')
  - **Response** (200): Array of routine objects, sorted by creation date (newest first)

#### Get Single Routine
- **GET** `/api/routines/:id`
  - Returns a specific routine by ID
  - **Response** (200): Routine object
  - **Error** (404): Routine not found

#### Create Routine
- **POST** `/api/routines`
  - Creates a new routine for the user
  - **Request Body**:
    ```json
    {
      "title": "Morning Yoga Flow",
      "description": "A gentle morning routine",
      "exercises": [
        {
          "name": "Sun Salutation",
          "type": "yoga",
          "duration": 10,
          "instructions": "Perform 5 rounds",
          "difficulty": "beginner"
        }
      ],
      "targetAreas": ["Full body"],
      "difficulty": "beginner",
      "duration": 15
    }
    ```
  - **Required**: `title`
  - **Response** (201): Created routine object

#### Update Routine
- **PUT** `/api/routines/:id`
  - Updates an existing routine
  - **Request Body** (all fields optional):
    ```json
    {
      "title": "Updated Title",
      "description": "Updated description",
      "exercises": [...],
      "targetAreas": [...],
      "difficulty": "intermediate",
      "duration": 20,
      "isActive": true
    }
    ```
  - **Response** (200): Updated routine object
  - **Error** (404): Routine not found

#### Delete Routine
- **DELETE** `/api/routines/:id`
  - Deletes a routine
  - **Response** (200): `{ message: 'Routine deleted successfully' }`
  - **Error** (404): Routine not found

---

### Progress Endpoints

**Base Path**: `/api/progress`  
**Authentication**: Required (all routes)

#### Get Progress Entries
- **GET** `/api/progress`
  - Returns progress entries for the authenticated user
  - **Query Parameters**:
    - `routineId` (optional): Filter by routine ID
    - `startDate` (optional): Filter from date (ISO string)
    - `endDate` (optional): Filter to date (ISO string)
  - **Response** (200): Array of progress objects (limited to 100, sorted by date descending)

#### Get Progress Statistics
- **GET** `/api/progress/stats`
  - Returns aggregated progress statistics
  - **Query Parameters**:
    - `startDate` (optional): Filter from date
    - `endDate` (optional): Filter to date
  - **Response** (200):
    ```json
    {
      "totalSessions": 25,
      "totalDuration": 375,
      "avgPainLevel": 3.5,
      "routinesCompleted": 5
    }
    ```

#### Create Progress Entry
- **POST** `/api/progress`
  - Creates a new progress entry
  - **Request Body**:
    ```json
    {
      "routine": "routine_id",
      "date": "2024-01-15T10:00:00Z",
      "completed": true,
      "painLevel": 3,
      "notes": "Felt good today",
      "duration": 15,
      "exercisesCompleted": 5
    }
    ```
  - **Response** (201): Created progress object with populated routine title

#### Update Progress Entry
- **PUT** `/api/progress/:id`
  - Updates an existing progress entry
  - **Request Body** (all fields optional):
    ```json
    {
      "date": "2024-01-15T10:00:00Z",
      "completed": true,
      "painLevel": 2,
      "notes": "Updated notes",
      "duration": 20,
      "exercisesCompleted": 6
    }
    ```
  - **Response** (200): Updated progress object
  - **Error** (404): Progress entry not found

#### Delete Progress Entry
- **DELETE** `/api/progress/:id`
  - Deletes a progress entry
  - **Response** (200): `{ message: 'Progress entry deleted successfully' }`
  - **Error** (404): Progress entry not found

---

### Admin Endpoints

**Base Path**: `/api/admin`  
**Authentication**: Required  
**Authorization**: Admin role only

#### Get Dashboard Statistics
- **GET** `/api/admin/stats`
  - Returns overall platform statistics
  - **Response** (200):
    ```json
    {
      "totalUsers": 150,
      "totalRoutines": 300,
      "totalProgress": 1250,
      "usersWithOnboarding": 120,
      "activeRoutines": 250,
      "completionRate": "80.0"
    }
    ```

#### Get All Users
- **GET** `/api/admin/users`
  - Returns paginated list of all users
  - **Query Parameters**:
    - `page` (optional, default: 1): Page number
    - `limit` (optional, default: 20): Items per page
  - **Response** (200):
    ```json
    {
      "users": [...],
      "pagination": {
        "page": 1,
        "limit": 20,
        "total": 150,
        "pages": 8
      }
    }
    ```

#### Get User Details
- **GET** `/api/admin/users/:id`
  - Returns detailed information about a specific user
  - **Response** (200):
    ```json
    {
      "user": {...},
      "profile": {...},
      "healthData": {...},
      "routines": 10,
      "progress": 25
    }
    ```
  - **Error** (404): User not found

#### Get All Routines
- **GET** `/api/admin/routines`
  - Returns paginated list of all routines across all users
  - **Query Parameters**:
    - `page` (optional, default: 1): Page number
    - `limit` (optional, default: 20): Items per page
  - **Response** (200):
    ```json
    {
      "routines": [...],
      "pagination": {
        "page": 1,
        "limit": 20,
        "total": 300,
        "pages": 15
      }
    }
    ```

#### Delete User
- **DELETE** `/api/admin/users/:id`
  - Deletes a user and all associated data (profile, health data, routines, progress)
  - **Error** (400): Cannot delete your own account
  - **Response** (200): `{ message: 'User deleted successfully' }`

---

### Legacy Endpoints

#### Groups (Legacy)
**Base Path**: `/api/groups`  
**Authentication**: Required

- **POST** `/api/groups` - Create a group
- **GET** `/api/groups` - Get groups (user's groups or all if admin)
- **DELETE** `/api/groups/:id` - Delete group (admin or creator only)

#### Expenses (Premium Feature)
**Base Path**: `/api/expenses`  
**Authentication**: Required  
**Subscription**: Premium subscription required

- **POST** `/api/expenses` - Create an expense (requires active subscription)
- **GET** `/api/expenses` - Get expenses (user's expenses or all if admin, requires active subscription)

#### Settlements (Premium Feature)
**Base Path**: `/api/settlements`  
**Authentication**: Required  
**Subscription**: Premium subscription required

- **POST** `/api/settlements` - Create a settlement
- **GET** `/api/settlements` - Get settlements (user's settlements or all if admin)

#### Yoga Poses
**Base Path**: `/api/yoga-poses`  
**Authentication**: Not required (except `/for-routine` endpoint)

- **GET** `/api/yoga-poses` - Get all yoga poses
  - Query params: `difficulty`, `type`, `search`, `limit`
- **GET** `/api/yoga-poses/search?q=query` - Search yoga poses
- **GET** `/api/yoga-poses/difficulty/:difficulty` - Get poses by difficulty
- **GET** `/api/yoga-poses/type/:type` - Get poses by type
- **GET** `/api/yoga-poses/for-routine` - Get poses for routine generation (auth required)
  - Query params: `difficulty`, `type`, `targetAreas[]`, `limit`

**Features:**
- Fetches from Kaggle dataset if `KAGGLE_YOGA_POSES_URL` is configured
- Falls back to comprehensive default database (25+ poses)
- 24-hour caching for performance
- Supports filtering by difficulty, type, and target areas

---

## Authentication & Authorization

The API supports **dual authentication methods**: JWT tokens and server-side sessions with cookies. This hybrid approach provides flexibility for different client types.

### Authentication Methods

#### 1. JWT Token Authentication (Current/Default)

The API uses JWT (JSON Web Tokens) for stateless authentication. Tokens are included in the `Authorization` header:

```
Authorization: Bearer <token>
```

**Token Structure:**
- **Secret**: Stored in `JWT_SECRET` environment variable
- **Expiration**: 7 days
- **Payload**:
  ```json
  {
    "id": "user_id",
    "role": "user|admin",
    "email": "user@example.com",
    "name": "User Name",
    "onboardingCompleted": false
  }
  ```

**Use Cases:**
- Mobile applications
- API clients
- Microservices
- Stateless architectures

#### 2. Server-Side Sessions with Cookies (Available)

Server-side sessions provide stateful authentication using secure HTTP-only cookies.

**Session Configuration:**
- **Storage**: MongoDB (using `connect-mongo`)
- **Cookie Name**: `yogacure.sid`
- **Expiration**: 24 hours
- **Security**: httpOnly, secure (HTTPS in production), sameSite: strict

**Session Data Stored:**
- `userId`: User's MongoDB ObjectId
- `userRole`: User's role (admin/user)
- `email`: User's email
- `name`: User's name
- `onboardingCompleted`: Onboarding status

**Use Cases:**
- Web browsers
- Traditional web applications
- When session revocation is needed
- Enhanced security requirements

**Implementation Guide:**
See `SESSION_IMPLEMENTATION_GUIDE.md` for complete implementation details.

### Authentication Middleware

- **Location**: `src/middlewares/auth.js`
- **Functions Available**:
  - `auth(req, res, next)` - Hybrid authentication (tries session first, falls back to JWT)
  - `authSession(req, res, next)` - Session-only authentication
  - `authJWT(req, res, next)` - JWT-only authentication

**Hybrid Authentication Flow:**
1. Checks for active session first
2. If session exists, loads user from session
3. If no session, falls back to JWT token from Authorization header
4. Attaches user to `req.user`
5. Returns 401 if neither session nor valid token found

### Authorization Middleware

- **Function**: `permit(...roles)`
  - Checks if authenticated user has required role
  - Returns 403 if user doesn't have required role
  - Usage: `permit('admin')` or `permit('admin', 'moderator')`

### Role-Based Access Control

- **User Role**: Can access own data only
- **Trainer Role**: Can access assigned users' data and trainer endpoints
- **Admin Role**: Can access all data and admin endpoints (also has access to trainer endpoints)

### Session Management Endpoints

When sessions are implemented, additional endpoints are available:

- **POST** `/api/auth/logout` - Destroy current session
- **GET** `/api/auth/session` - Get current session information

### Choosing Authentication Method

**Use JWT when:**
- Building mobile apps
- Need stateless authentication
- Working with microservices
- API-to-API communication

**Use Sessions when:**
- Building traditional web apps
- Need session revocation
- Want enhanced security (httpOnly cookies)
- Need to track active sessions

---

## Middleware

### Rate Limiting
**Location**: `src/middlewares/rateLimiter.js`

#### API Rate Limiter
- **Limit**: 100 requests per 15 minutes per IP
- **Applied to**: All `/api/*` routes
- **Headers**: Returns rate limit info in standard headers

#### Auth Rate Limiter
- **Limit**: 5 requests per 15 minutes per IP
- **Applied to**: `/api/auth/*` routes
- **Purpose**: Prevent brute force attacks

### Validation Middleware
**Location**: `src/middlewares/validation.js`

- **Function**: `handleValidationErrors`
- **Purpose**: Processes express-validator results
- **Response**: Returns 400 with validation errors if validation fails

### Error Handling
- **Global Error Handler**: Catches all unhandled errors
- **Status Codes**: Uses error status or defaults to 500
- **Development Mode**: Includes stack trace in error response
- **Production Mode**: Hides stack trace for security

---

## Security Features

### Password Security
- Passwords are hashed using bcryptjs with salt rounds of 10
- Minimum password length: 6 characters
- Passwords are never returned in API responses
- Password field is excluded from default queries (`select: false`)

### CORS Configuration
- Configurable allowed origins via `CORS_ORIGINS` environment variable
- Default origins: `http://localhost:5173`, `http://localhost:8080`
- Credentials enabled for authenticated requests

### Rate Limiting
- Prevents API abuse and brute force attacks
- Different limits for general API and authentication endpoints

### Input Validation
- Email validation and normalization
- Password strength requirements
- Data type and range validation in models
- Express-validator for request body validation

### Token Security
- JWT tokens expire after 7 days
- Token verification on every authenticated request
- User validation on each request (checks if user still exists)

---

## Error Handling

### Error Response Format
```json
{
  "error": "Error message",
  "stack": "Stack trace (development only)"
}
```

### Common HTTP Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request (validation errors, invalid input)
- **401**: Unauthorized (missing or invalid token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource doesn't exist)
- **500**: Internal Server Error

### Error Handling Flow
1. Route handlers use `express-async-errors` for async error handling
2. Validation errors are caught by validation middleware
3. Authentication errors are caught by auth middleware
4. All other errors are caught by global error handler
5. Errors are logged to console
6. Appropriate status code and message are returned

---

## Configuration

### Environment Variables

Create a `.env` file in the backend root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/yogacure

# JWT Secret (REQUIRED - use a strong random string)
JWT_SECRET=your_strong_secret_key_here

# Session Secret (OPTIONAL - for session-based auth)
SESSION_SECRET=your_very_strong_session_secret_key
COOKIE_DOMAIN=localhost  # Optional: Set for production domain

# CORS Origins (comma-separated - include all portal URLs)
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:8080

# Kaggle Yoga Poses Dataset (Optional)
# If provided, fetches yoga poses from Kaggle dataset
# Otherwise uses comprehensive default database
KAGGLE_YOGA_POSES_URL=https://your-kaggle-dataset-url.json
```

### Required Environment Variables
- `JWT_SECRET`: Strong secret key for JWT signing (warning shown if not set or using default)
- `MONGO_URI`: MongoDB connection string (defaults to local MongoDB)

### Optional Environment Variables
- `PORT`: Server port (defaults to 5000)
- `NODE_ENV`: Environment mode (development/production)
- `CORS_ORIGINS`: Comma-separated list of allowed origins
- `SESSION_SECRET`: Strong secret for session signing (required if using sessions)
- `COOKIE_DOMAIN`: Cookie domain for production (optional)

### Server Startup
The server:
1. Validates JWT_SECRET configuration
2. Connects to MongoDB
3. Starts Express server on configured port
4. Logs connection status and environment

### Scripts
- `npm start`: Start production server
- `npm run dev`: Start development server with nodemon

---

## API Response Format

### Success Response
Most endpoints return the requested resource directly:
```json
{
  "id": "...",
  "field1": "value1",
  "field2": "value2"
}
```

### Paginated Response
```json
{
  "items": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

### Error Response
```json
{
  "error": "Error message"
}
```

### Validation Error Response
```json
{
  "error": "Validation failed",
  "details": [
    {
      "msg": "Email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

---

## Database Indexes

The following indexes are created for performance optimization:

- **User**: `email`, `role`
- **Profile**: `user`
- **HealthData**: `user`
- **Routine**: `user`, `isActive`
- **Progress**: `user` + `date` (compound, descending), `routine`

---

## Best Practices Implemented

1. **Password Security**: Bcrypt hashing with salt
2. **Input Validation**: Comprehensive validation on all inputs
3. **Error Handling**: Centralized error handling with appropriate status codes
4. **Rate Limiting**: Protection against abuse
5. **CORS**: Proper cross-origin configuration
6. **Database Indexing**: Optimized queries with indexes
7. **Async Error Handling**: Proper async/await error handling
8. **Environment Configuration**: Secure configuration management
9. **Role-Based Access**: Proper authorization checks
10. **Data Population**: Efficient use of Mongoose populate for references

---

## Notes

- **Portal Architecture**: Admin and Trainer portals run on separate ports (5174 and 5175) for better isolation
- **Subscription Features**: Expenses and Settlements require an active premium subscription
- **Yoga Poses API**: Integrated with Kaggle dataset support with comprehensive fallback database
- Legacy endpoints (groups, expenses, settlements) are premium features, not marked for removal
- All timestamps are automatically managed by Mongoose
- User passwords are automatically excluded from JSON serialization
- The API uses `express-async-errors` to handle async errors without try-catch in every route
- Status monitor is available at the root path for real-time server monitoring
- The API supports both JWT and session-based authentication (hybrid approach)
- Token refresh: New tokens are issued after onboarding completion with updated status
- See `SESSION_IMPLEMENTATION_GUIDE.md` for session implementation details
- See `YOGA_POSES_SETUP.md` for yoga poses API configuration

---

## Related Documentation

- **[SESSION_IMPLEMENTATION_GUIDE.md](./SESSION_IMPLEMENTATION_GUIDE.md)** - Complete guide for implementing server-side sessions and cookies
- **[BACKEND_FAULTS_ANALYSIS.md](./BACKEND_FAULTS_ANALYSIS.md)** - Analysis of identified issues and faults
- **[FIXES_APPLIED.md](./FIXES_APPLIED.md)** - Summary of all fixes and improvements applied

---

## Future Enhancements (Potential)

- Email verification
- Password reset functionality
- Refresh token mechanism
- API versioning
- Request logging and analytics
- File upload support for profile pictures
- Social authentication (OAuth)
- WebSocket support for real-time features
- Advanced search and filtering
- Export functionality for user data
- Redis caching layer
- Comprehensive testing suite

---

**Last Updated**: 2024  
**API Version**: 1.0.0  
**Service Name**: YogaCure Backend API

