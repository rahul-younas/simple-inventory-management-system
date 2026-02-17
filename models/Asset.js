import mongoose from 'mongoose';

/**
 * Asset Model
 * Represents inventory assets with full tracking capabilities
 * Includes category, location, status, and audit trail
 */

const AssetSchema = new mongoose.Schema(
    {
        // Asset name/title
        name: {
            type: String,
            required: [true, 'Please provide an asset name'],
            trim: true,
        },

        // Unique serial number for tracking
        serialNumber: {
            type: String,
            required: [true, 'Please provide a serial number'],
            unique: true,
            trim: true,
            uppercase: true,
        },

        // Reference to Category model
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Please assign a category'],
        },

        // Date when asset was purchased
        purchaseDate: {
            type: Date,
            required: [true, 'Please provide a purchase date'],
        },

        // Reference to Location model
        location: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Location',
            required: [true, 'Please assign a location'],
        },

        // Current status of the asset
        status: {
            type: String,
            enum: {
                values: ['Available', 'In Use', 'In Repair', 'Retired'],
                message: 'Status must be Available, In Use, In Repair, or Retired',
            },
            default: 'Available',
        },

        // Quantity of this asset (for bulk items)
        quantity: {
            type: Number,
            default: 1,
            min: [0, 'Quantity cannot be negative'],
        },

        // Additional notes or comments about the asset
        notes: {
            type: String,
            trim: true,
            default: '',
        },

        // Reference to User who created this asset
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        // Automatically add createdAt and updatedAt timestamps
        timestamps: true,
    }
);

// Index for faster searches
AssetSchema.index({ name: 'text', serialNumber: 'text' });

// Prevent model recompilation during hot reload in development
export default mongoose.models.Asset || mongoose.model('Asset', AssetSchema);
