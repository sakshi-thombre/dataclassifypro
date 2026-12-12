const mongoose = require('mongoose');

// This function handles our connection to the MongoDB database.
// We make it an asynchronous function (using async/await) because connecting to a database
// takes time, and we don't want to freeze the rest of our application while waiting.
const connectDB = async () => {
  try {
    // Railway's MongoDB reference can be added as MONGO_URL.
    const configuredURI = process.env.MONGO_URI?.trim() || process.env.MONGO_URL?.trim();
    if (!configuredURI && process.env.RAILWAY_ENVIRONMENT_ID) {
      throw new Error('Set MONGO_URI or MONGO_URL on the app service using the MongoDB connection reference.');
    }
    const mongoURI = configuredURI || 'mongodb://localhost:27017/dataclassifypro';

    // We use mongoose.connect to establish the connection.
    // 'await' tells Node.js to wait for the connection to resolve or reject before proceeding.
    const conn = await mongoose.connect(mongoURI);

    // If the connection is successful, print the host name of the connected database.
    console.log(`Successfully connected to MongoDB: ${conn.connection.host}`);
  } catch (error) {
    // If an error occurs during connection, we catch it here.
    console.error(`Database connection failed: ${error.message}`);
    
    // Exit the process with failure code 1 to stop the server since it can't run without a database.
    process.exit(1);
  }
};

// Export the function so it can be imported and used in other files (like server.js)
module.exports = connectDB;
