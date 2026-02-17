import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import { getCurrentUser } from '../../../../lib/auth-utils';

/**
 * POST /api/auth/register
 * Register a new user
 * - Public users can only register as Viewer
 * - Admin users can register users with any role
 */
export async function POST(request) {
    try {
        // Parse request body
        const { name, email, password, role } = await request.json();

        // Validate required fields
        if (!name || !email || !password) {
            return NextResponse.json(
                { error: 'Please provide name, email, and password' },
                { status: 400 }
            );
        }

        // Validate password length
        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 400 }
            );
        }

        // Determine user role
        let userRole = 'Viewer'; // Default role for public registration

        // Check if request is from an Admin (for creating users with specific roles)
        const currentUser = await getCurrentUser();
        if (currentUser && currentUser.role === 'Admin' && role) {
            // Admin can create users with any role
            if (['Admin', 'Manager', 'Viewer'].includes(role)) {
                userRole = role;
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: userRole,
        });

        // Return success response (exclude password)
        return NextResponse.json(
            {
                message: 'User registered successfully',
                user: {
                    id: newUser._id,
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Registration error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            return NextResponse.json(
                { error: Object.values(error.errors).map(e => e.message).join(', ') },
                { status: 400 }
            );
        }

        // Handle other errors
        return NextResponse.json(
            { error: 'Failed to register user' },
            { status: 500 }
        );
    }
}
