require('dotenv').config();

const connectDB = require('./config/db');
const { createApp } = require('./app');

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.warn('[warn] JWT_SECRET is not set in .env — auth will return 503 until you add it (see .env.example).');
}

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('Failed to start:', err.message);
    process.exit(1);
  }

  const app = createApp();

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start();
