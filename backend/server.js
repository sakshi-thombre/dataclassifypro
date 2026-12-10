require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Do not accept requests until the database is ready.
async function start() {
  await connectDB();
  app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}
start();
