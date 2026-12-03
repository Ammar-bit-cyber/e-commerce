import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ecommerce";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  const state = mongoose.connection.readyState;

  if (cached.conn && state === 1) {
    return cached.conn;
  }

  // Connection dropped or never established: allow a fresh attempt
  if (state === 0) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    }).catch((error) => {
      // Don't cache a failed connection attempt, so the next request retries
      cached.promise = null;
      cached.conn = null;
      throw error;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
