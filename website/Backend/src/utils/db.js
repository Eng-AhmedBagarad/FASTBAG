const mongoose = require("mongoose");

async function connectDb(uri) {
  if (!uri) throw Object.assign(new Error("MONGODB_URI is required"), { status: 500 });
  await mongoose.connect(uri, { autoIndex: true });
}

module.exports = { connectDb };
