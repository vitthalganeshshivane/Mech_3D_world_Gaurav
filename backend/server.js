require('dotenv').config();
const { createApp } = require('./app');
const { connectDatabase } = require('./config/db');
const { configureCloudinary } = require('./config/cloudinary');
const { configureWebPush } = require('./config/webpush');
const { bootstrapDefaults } = require('./services/bootstrapService');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
      throw new Error('JWT_SECRET environment variable is required.');
    }

    await connectDatabase();
    configureCloudinary();
    configureWebPush();
    await bootstrapDefaults();

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[Server] Mech3D World backend listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('[Startup Fatal] Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
