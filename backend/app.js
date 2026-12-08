const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { getDatabaseStatus } = require('./config/db');
const { noSqlSanitizer } = require('./utils/sanitize');
const { apiLimiter } = require('./middleware/rateLimiters');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const materialColourRoutes = require('./routes/materialColourRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const productRoutes = require('./routes/productRoutes');
const adminProductRoutes = require('./routes/adminProductRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const customerAccountRoutes = require('./routes/customerAccountRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const quotationRoutes = require('./routes/quotationRoutes');
const productionDeliveryRoutes = require('./routes/productionDeliveryRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const seoRoutes = require('./routes/seoRoutes');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(noSqlSanitizer);
  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    const db = getDatabaseStatus();
    if (!db.isConnected) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
        database: db,
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Mech3D World API is operational.',
      database: db,
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin/auth', adminAuthRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/admin/products', adminProductRoutes);
  app.use('/api/admin/uploads', uploadRoutes);
  app.use('/api/seo', seoRoutes);
  app.use('/api', categoryRoutes);
  app.use('/api', materialColourRoutes);
  app.use('/api', settingsRoutes);
  app.use('/api', customerAccountRoutes);
  app.use('/api', enquiryRoutes);
  app.use('/api', quotationRoutes);
  app.use('/api', productionDeliveryRoutes);
  app.use('/api', reviewRoutes);
  app.use('/api', notificationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
