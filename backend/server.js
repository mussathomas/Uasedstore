require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');

// validate required env variables
if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is not set. Using fallback insecure secret.');
  process.env.JWT_SECRET = 'defaultsecret';
}
if (!process.env.MONGO_URI) {
  console.error('MONGO_URI not defined in .env, exiting.');
  process.exit(1);
}

// connect to database
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));