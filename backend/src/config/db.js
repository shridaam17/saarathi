const mongoose = require("mongoose");

const PLACEHOLDER_URI = "your_mongodb_connection_string_here";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 * Retries transient TLS/network errors before exiting.
 * @returns {Promise<boolean>} True if connected, false if URI is missing/placeholder.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri === PLACEHOLDER_URI) {
    console.warn(
      "MONGO_URI is not configured yet. Add your MongoDB connection string to backend/.env"
    );
    return false;
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const conn = await mongoose.connect(mongoUri, {
        family: 4,
        serverSelectionTimeoutMS: 10000
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return true;
    } catch (error) {
      console.error(
        `MongoDB connection attempt ${attempt}/${MAX_RETRIES} failed: ${error.message}`
      );
      if (attempt < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }

  process.exit(1);
}

module.exports = connectDB;
