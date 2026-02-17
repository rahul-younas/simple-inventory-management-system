import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Category from '../../../../models/Category';
import { requireAdmin } from '../../../../lib/auth-utils';

/**
 * GET /api/categories/[id]
 * Get single category details
 * Access: Admin only
 */
export async function GET(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;
        const category = await Category.findById(id);

        if (!category) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ data: category });

    } catch (error) {
        console.error('Category GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch category' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/categories/[id]
 * Update a category
 * Access: Admin only
 */
export async function PUT(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;
        const body = await request.json();

        // Check if name is taken by another category
        if (body.name) {
            const existingCategory = await Category.findOne({
                name: { $regex: new RegExp(`^${body.name}$`, 'i') },
                _id: { $ne: id }
            });

            if (existingCategory) {
                return NextResponse.json(
                    { error: 'Category with this name already exists' },
                    { status: 400 }
                );
            }
        }

        const category = await Category.findByIdAndUpdate(
            id,
            body,
            { new: true, runValidators: true }
        );

        if (!category) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Category updated successfully',
            data: category
        });

    } catch (error) {
        console.error('Category PUT error:', error);
        return NextResponse.json(
            { error: 'Failed to update category' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/categories/[id]
 * Delete a category
 * Access: Admin only
 */
export async function DELETE(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;

        // Optional: Check if assets depend on this category
        // For simplicity, we might allow deletion or block it. 
        // A "Simple" system might just set them to null or block. 
        // Let's block if in use for safety.
        /* 
        const Asset = require('../../../models/Asset').default;
        const assetsCount = await Asset.countDocuments({ category: id });
        if (assetsCount > 0) {
            return NextResponse.json(
                { error: `Cannot delete category. It is used by ${assetsCount} assets.` },
                { status: 400 }
            );
        }
        */
        // Commented out to avoid circular dependency issues if not handled carefully, 
        // and keeping it "Simple" per project name. But let's stick to standard delete.

        const category = await Category.findByIdAndDelete(id);

        if (!category) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Category deleted successfully'
        });

    } catch (error) {
        console.error('Category DELETE error:', error);
        return NextResponse.json(
            { error: 'Failed to delete category' },
            { status: 500 }
        );
    }
}
