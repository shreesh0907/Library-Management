const mongoose = require("mongoose");

async function connectDB() {
  const databaseUrl = process.env.MONGO_URI;

  if (!databaseUrl) {
    throw new Error("MONGO_URI must be configured before starting the API");
  }

  await mongoose.connect(databaseUrl);
  console.log("Connected to MongoDB");
}

module.exports = connectDB;
