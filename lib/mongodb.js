import mongoose from 'mongoose';

/**
 * Global MongoDB connection handler
 * This ensures we reuse the same connection across hot reloads in development
 */

// Global variable to store the cached connection
let cached = global.mongoose;

// Initialize cache if it doesn't exist
if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB database
 * Uses connection pooling to optimize performance
 * @returns {Promise} MongoDB connection instance
 */
async function connectDB() {
    // Return existing connection if available
    if (cached.conn) {
        return cached.conn;
    }

    // Create new connection promise if one doesn't exist
    if (!cached.promise) {
        const opts = {
            bufferCommands: false, // Disable mongoose buffering
        };

        // Get MongoDB URI from environment variables
        const MONGODB_URI = process.env.MONGODB_URI;

        if (!MONGODB_URI) {
            throw new Error(
                'Please define the MONGODB_URI environment variable inside .env.local'
            );
        }

        // Create connection promise
        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            console.log('✅ MongoDB connected successfully');
            return mongoose;
        });
    }

    try {
        // Wait for connection to establish
        cached.conn = await cached.promise;
    } catch (error) {
        // Reset promise on error so next call will retry
        cached.promise = null;
        console.error('❌ MongoDB connection error:', error);
        throw error;
    }

    return cached.conn;
}

export default connectDB;
