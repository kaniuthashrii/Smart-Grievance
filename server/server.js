const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ===== Middleware =====

// CORS - Allow frontend to connect
app.use(
  cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// ===== Routes =====

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Grievance API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Auth routes
app.use('/api/auth', require('./routes/authRoutes'));

// Complaint routes
app.use('/api/complaints', require('./routes/complaintRoutes'));

// Dashboard stats route (alternative path matching frontend)
const { protect } = require('./middleware/authMiddleware');
const { getDashboardStats } = require('./controllers/complaintController');
app.get('/api/dashboard/stats', protect, getDashboardStats);
app.get('/api/admin/dashboard/stats', protect, getDashboardStats);

// ===== Error Handling =====
app.use(notFound);
app.use(errorHandler);

// ===== Start Server =====
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('');
  console.log('============================================');
  console.log('  Smart Grievance Solution - Backend API');
  console.log('============================================');
  console.log(`  🚀 Server:      http://localhost:${PORT}`);
  console.log(`  📡 API Base:     http://localhost:${PORT}/api`);
  console.log(`  🏥 Health:       http://localhost:${PORT}/api/health`);
  console.log(`  🌍 Environment:  ${process.env.NODE_ENV || 'development'}`);
  console.log('============================================');
  console.log('');
});
