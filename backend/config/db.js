const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('MongoDB Atlas connection failed: ' + error.message);
    console.warn('Tip: Verify that your IP address or 0.0.0.0/0 is whitelisted in MongoDB Atlas under Network Access.');
    process.exit(1);
  }
};

module.exports = connectDB;
