import mongoose from 'mongoose';

/**
 * Category Model
 * Represents asset categories (e.g., IT Equipment, Office Furniture, Tools)
 * Used to organize and classify assets
 */

const CategorySchema = new mongoose.Schema(
    {
        // Category name (must be unique)
        name: {
            type: String,
            required: [true, 'Please provide a category name'],
            unique: true,
            trim: true,
        },

        // Optional description of the category
        description: {
            type: String,
            trim: true,
            default: '',
        },

        // Threshold for low stock alerts
        // When total quantity of assets in this category falls below this number,
        // it will appear in the Low Stock Report
        lowStockThreshold: {
            type: Number,
            default: 10,
            min: [0, 'Threshold cannot be negative'],
        },
    },
    {
        // Automatically add createdAt and updatedAt timestamps
        timestamps: true,
    }
);

// Prevent model recompilation during hot reload in development
export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
