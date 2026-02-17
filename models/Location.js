import mongoose from 'mongoose';

/**
 * Location Model
 * Represents physical locations where assets can be assigned
 * (e.g., Office A, Warehouse 1, Remote Employee)
 */

const LocationSchema = new mongoose.Schema(
    {
        // Location name (must be unique)
        name: {
            type: String,
            required: [true, 'Please provide a location name'],
            unique: true,
            trim: true,
        },

        // Optional description of the location
        description: {
            type: String,
            trim: true,
            default: '',
        },
    },
    {
        // Automatically add createdAt and updatedAt timestamps
        timestamps: true,
    }
);

// Prevent model recompilation during hot reload in development
export default mongoose.models.Location || mongoose.model('Location', LocationSchema);
