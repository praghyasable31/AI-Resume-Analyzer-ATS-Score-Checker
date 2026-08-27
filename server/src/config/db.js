const mongoose = require('mongoose');

/**
 * Asynchronously connect to MongoDB database
 */
const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai_resume_analyzer';

  try {
    const conn = await mongoose.connect(mongoURI);
    const dbName = conn.connection.name || 'ai_resume_analyzer';
    console.log(`[MongoDB] Connected successfully to database: ${dbName}`);
  } catch (error) {
    console.error(`[MongoDB] Connection failed: ${error.message}`);
    // Non-blocking: Do not exit process so server can continue serving ATS & AI features
  }
};

module.exports = connectDB;
