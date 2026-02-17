import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import User from '../../../../models/User';
import { requireAdmin } from '../../../../lib/auth-utils';
import bcrypt from 'bcryptjs';

/**
 * GET /api/users/[id]
 * Get single user details
 * Access: Admin only
 */
export async function GET(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;
        const user = await User.findById(id).select('-password');

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ data: user });

    } catch (error) {
        console.error('User GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch user' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/users/[id]
 * Update a user
 * Access: Admin only
 */
export async function PUT(request, { params }) {
    try {
        // Ensure user is Admin
        await requireAdmin();
        await connectDB();

        const { id } = await params;
        const body = await request.json();

        // Find user
        const user = await User.findById(id);
        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        // Update fields if provided
        if (body.name) user.name = body.name;
        if (body.email) user.email = body.email;
        if (body.role) user.role = body.role;
        if (body.isActive !== undefined) user.isActive = body.isActive;

        // Update password if provided
        if (body.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(body.password, salt);
        }

        await user.save();

        // Return user without password
        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            updatedAt: user.updatedAt,
        };

        return NextResponse.json({
            message: 'User updated successfully',
            data: userResponse
        });

    } catch (error) {
        console.error('Users PUT error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update user' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/users/[id]
 * Delete a user
 * Access: Admin only
 */
export async function DELETE(request, { params }) {
    try {
        // Ensure user is Admin
        await requireAdmin();
        await connectDB();

        const { id } = await params;

        // Find and delete user
        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error('Users DELETE error:', error);
        return NextResponse.json(
            { error: 'Failed to delete user' },
            { status: 500 }
        );
    }
}
