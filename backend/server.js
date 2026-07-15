require('dotenv').config(); // Load environment variables from .env file
const app = require('./app');
const connectDB = require('./config/db'); // Import our database connection function

// Define the port (fallback to 5000 if not specified in .env)
const PORT = process.env.PORT || 5000;

// Connect to our MongoDB database
connectDB();

// Start our Express server and listen for incoming requests
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
