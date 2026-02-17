import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Category from '../../../models/Category';
import { requireAuth, requireAdmin } from '../../../lib/auth-utils';

/**
 * GET /api/categories
 * List all categories
 * Access: Authenticated Users
 */
export async function GET() {
    try {
        await requireAuth();
        await connectDB();

        const categories = await Category.find().sort('name');

        return NextResponse.json({ data: categories });
    } catch (error) {
        console.error('Categories GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch categories' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/categories
 * Create new category
 * Access: Admin only
 */
export async function POST(request) {
    try {
        await requireAdmin();
        const body = await request.json();

        await connectDB();

        // Check for duplicate
        const existingCategory = await Category.findOne({
            name: { $regex: new RegExp(`^${body.name}$`, 'i') }
        });

        if (existingCategory) {
            return NextResponse.json(
                { error: 'Category with this name already exists' },
                { status: 400 }
            );
        }

        const category = await Category.create(body);

        return NextResponse.json(
            { message: 'Category created successfully', data: category },
            { status: 201 }
        );
    } catch (error) {
        console.error('Categories POST error:', error);

        if (error.name === 'ValidationError') {
            return NextResponse.json(
                { error: Object.values(error.errors).map(e => e.message).join(', ') },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to create category' },
            { status: 500 }
        );
    }
}

