require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Do not accept requests until the database is ready.
async function start() {
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32 || process.env.JWT_SECRET === 'your_jwt_secret_key_here') {
    console.error('Set JWT_SECRET to a random value of at least 32 bytes.');
    process.exitCode = 1;
    return;
  }
  await connectDB();
  app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}
start();
