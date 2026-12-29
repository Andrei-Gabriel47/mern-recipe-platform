const mongoose = require('mongoose');

/**
 * Realizeaza conexiunea cu baza de date MongoDB.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('Variabila MONGODB_URI nu este configurata.');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000
  });

  console.log('MongoDB conectat cu succes.');
  console.log(`Baza de date: ${mongoose.connection.name}`);
};

module.exports = connectDB;