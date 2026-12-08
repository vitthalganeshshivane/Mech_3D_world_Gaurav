const mongoose = require('mongoose');

let isConnected = false;

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGODB_URI environment variable is not configured. Please set a valid MongoDB Atlas connection string in backend/.env.'
    );
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    isConnected = true;
    console.log('[DB] Connected to MongoDB Atlas.');
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    console.error('[DB] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('[DB] MongoDB disconnected.');
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  isConnected = mongoose.connection.readyState === 1;
  return mongoose.connection;
}

function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    isConnected: readyState === 1 && isConnected,
    state: states[readyState] || 'unknown',
    readyState,
  };
}

module.exports = {
  connectDatabase,
  getDatabaseStatus,
};
