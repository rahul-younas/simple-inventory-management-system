import mongoose from 'mongoose';

/**
 * User Model
 * Represents system users with role-based access control
 * Roles: Admin (full access), Manager (update assets), Viewer (read-only)
 */

const UserSchema = new mongoose.Schema(
    {
        // User's full name
        name: {
            type: String,
            required: [true, 'Please provide a name'],
            trim: true,
        },

        // User's email address (used for login)
        email: {
            type: String,
            required: [true, 'Please provide an email'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email address',
            ],
        },

        // Hashed password (never store plain text passwords)
        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Don't include password in queries by default
        },

        // User role determines permissions
        role: {
            type: String,
            enum: {
                values: ['Admin', 'Manager', 'Viewer'],
                message: 'Role must be either Admin, Manager, or Viewer',
            },
            default: 'Viewer',
        },

        // Account status (for deactivation instead of deletion)
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        // Automatically add createdAt and updatedAt timestamps
        timestamps: true,
    }
);

// Prevent model recompilation during hot reload in development
export default mongoose.models.User || mongoose.model('User', UserSchema);
