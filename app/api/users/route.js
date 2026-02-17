import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import { requireAdmin } from '../../../lib/auth-utils';
import bcrypt from 'bcryptjs';

/**
 * GET /api/users
 * List all users
 * Access: Admin only
 */
export async function GET() {
    try {
        await requireAdmin();
        await connectDB();

        const users = await User.find().select('-password').sort('name');

        return NextResponse.json({ data: users });
    } catch (error) {
        console.error('Users GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch users' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/users
 * Create a new user
 * Access: Admin only
 */
export async function POST(request) {
    try {
        await requireAdmin();
        await connectDB();

        const body = await request.json();

        // Validate required fields
        if (!body.name || !body.email || !body.password || !body.role) {
            return NextResponse.json(
                { error: 'Please provide all required fields' },
                { status: 400 }
            );
        }

        // Check if user exists
        const userExists = await User.findOne({ email: body.email });
        if (userExists) {
            return NextResponse.json(
                { error: 'User already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(body.password, salt);

        // Create user
        const user = await User.create({
            name: body.name,
            email: body.email,
            password: hashedPassword,
            role: body.role,
        });

        // Return user without password
        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        };

        return NextResponse.json({
            message: 'User created successfully',
            data: userResponse
        }, { status: 201 });

    } catch (error) {
        console.error('Users POST error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to create user' },
            { status: 500 }
        );
    }
}
