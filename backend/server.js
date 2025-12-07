require('dotenv').config();
const express = require('express');
require('express-async-errors');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const statusMonitor = require('express-status-monitor');

const routes = require('./src/routes');
const { apiLimiter } = require('./src/middlewares/rateLimiter');

// Initialize scheduled jobs
require('./src/jobs/scheduledJobs');

const app = express();

// CORS configuration
const corsOrigins = process.env.CORS_ORIGINS 
  ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:8080'];

app.use(cors({
  origin: corsOrigins,
  credentials: true
}));

app.use(statusMonitor());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// basic route
app.get('/', (req,res)=> res.json({
  ok: true,
  service: "YogaCure Backend API",
  version: "1.0.0",
  endpoints: {
    auth: "/api/auth",
    profiles: "/api/profiles",
    health: "/api/health",
    routines: "/api/routines"
  }
}));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// global error handler
app.use((err, req, res, next)=>{
  console.error('Error:', err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  // Don't leak error details in production
  const errorResponse = {
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  };
  
  res.status(status).json(errorResponse);
});

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure';

// Validate JWT_SECRET
if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'changeme') {
  console.warn('⚠️  WARNING: Using default or weak JWT_SECRET. Set a strong JWT_SECRET in .env file!');
}

mongoose.connect(MONGO, {
  autoIndex: true,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
})
.then(()=> {
  console.log('✅ MongoDB connected to:', MONGO);
  app.listen(PORT, ()=> {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
})
.catch(err=> {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});
