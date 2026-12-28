import "server-only";

import mongoose from "mongoose";

/**
 * Cached Mongoose connection.
 *
 * In development Next.js clears module state on every hot reload, which would
 * otherwise open a new connection pool each time. Keeping the connection (and
 * the in-flight promise) on `globalThis` reuses one pool across reloads.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  __modernBlogMongoose?: MongooseCache;
};

const cached: MongooseCache = (globalForMongoose.__modernBlogMongoose ??= {
  conn: null,
  promise: null,
});

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (see .env.example).",
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        // Fail fast instead of buffering queries when the database is down.
        bufferCommands: false,
        serverSelectionTimeoutMS: 10_000,
        maxPoolSize: 10,
      })
      .catch((error: unknown) => {
        // Allow the next request to retry the connection.
        cached.promise = null;
        console.error("[mongodb] Connection failed:", error);
        throw new Error("Unable to connect to the database.");
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
