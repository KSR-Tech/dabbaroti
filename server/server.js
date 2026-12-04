const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Global crash-prevention handlers
process.on('uncaughtException', (err) => {
  console.error('⚠️ Uncaught Exception intercepted (server kept running):', err.stack || err);
});
process.on('unhandledRejection', (reason) => {
  console.error('⚠️ Unhandled Rejection intercepted (server kept running):', reason);
});

// Load environment variables from server/.env or root .env
const envPaths = [
  path.join(__dirname, '.env'),
  path.join(__dirname, '../.env'),
  path.join(process.cwd(), '.env'),
  path.join(process.cwd(), 'server/.env'),
];
for (const p of envPaths) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
    break;
  }
}

const { connectDB } = require('./config/db');
const { syncDatabase, TiffinPlan } = require('./models');
const seedDatabase = require('./utils/seedData');
const { ensureAdminUser } = require('./utils/seedData');
const migrator = require('./utils/migrator');

// Connect to SQL Database & initialize schema (awaited before handling /api requests)
const dbReadyPromise = connectDB().then(async (connected) => {
  if (connected) {
    try {
      await migrator.up();
      await syncDatabase();
      const count = await TiffinPlan.count();
      if (count === 0) {
        console.log('⚡ Initializing default SQL database records...');
        await seedDatabase(false);
      }
      await ensureAdminUser();
    } catch (e) {
      console.warn('Database initialization note:', e.message);
    }
  }
}).catch((err) => {
  console.warn('⚡ Database startup notice:', err.message);
});

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health & Root status route (always works even if DB is reconnecting)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    database: 'SQL',
    brand: 'Dabba Roti',
    service: 'Home-style Daily Tiffin & Meal Subscription',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Ensure migrations, schema sync, and admin seed finish before API routes handle requests
app.use('/api', async (req, res, next) => {
  await dbReadyPromise;
  next();
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/plans', require('./routes/planRoutes'));
app.use('/api/custom-plans', require('./routes/customPlanRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/enquiries', require('./routes/enquiryRoutes'));
app.use('/api/deliveries', require('./routes/deliveryRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Serve frontend static files whenever dist/ exists (Hostinger, Render, VPS, or Docker)
const candidateDistPaths = [
  path.join(__dirname, '../dist'),
  path.join(__dirname, '../client/dist'),
  path.join(__dirname, '../public_html'),
  path.join(process.cwd(), 'dist'),
  path.join(process.cwd(), 'public_html'),
];
const clientDistPath = candidateDistPaths.find(p => fs.existsSync(path.join(p, 'index.html')));

if (clientDistPath) {
  app.use(express.static(clientDistPath));

  app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: `API route ${req.originalUrl} not found` });
  });

  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      status: 'online',
      message: 'Dabba Roti API Server is running. Frontend static build will be served once built into dist/.',
      health: '/api/health'
    });
  });

  app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: `API route ${req.originalUrl} not found` });
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack || err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5001;

// Only bind port if not running as a serverless function (e.g. Vercel)
if (!process.env.VERCEL) {
  const server = app.listen(PORT, () => {
    console.log(`🚀 Dabba Roti Server running on port ${PORT}`);
    console.log(`🥘 Website: www.dabbaroti.com`);
    console.log(`🍛 Tagline: "A Taste You'll Keep Coming Back For!"`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const numericPort = Number(PORT);
      if (!isNaN(numericPort)) {
        const fallbackPort = numericPort + 1;
        console.warn(`⚠️ Port ${PORT} was busy, automatically listening on fallback port ${fallbackPort}`);
        app.listen(fallbackPort);
      }
    } else {
      console.error('Server error:', err);
    }
  });
}

module.exports = app;
