import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__mongooseCache ?? { conn: null, promise: null };
global.__mongooseCache = cached;

export function getMongoUriStatus():
  | { configured: true; uri: string }
  | { configured: false; reason: string } {
  const uri = process.env.MONGODB_URI?.trim() || '';
  if (!uri) {
    return {
      configured: false,
      reason: 'MONGODB_URI is not set in .env or environment variables.',
    };
  }
  if (uri.includes('<YOUR_CLUSTER_HOST>') || uri.includes('<username>') || uri.includes('<password>')) {
    return {
      configured: false,
      reason:
        'Replace <YOUR_CLUSTER_HOST> in MONGODB_URI inside .env with your MongoDB Atlas cluster hostname (e.g. cluster0.xxxxx.mongodb.net).',
    };
  }
  return { configured: true, uri };
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const status = getMongoUriStatus();
  if (!status.configured) {
    throw new Error(status.reason);
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(status.uri, {
        bufferCommands: false,
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 6000,
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
