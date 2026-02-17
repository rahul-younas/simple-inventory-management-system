import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Asset from '../../../../models/Asset';
import { requireAuth, requireAdmin } from '../../../../lib/auth-utils';
import { auth } from '../../../../auth';

/**
 * GET /api/assets/[id]
 * Get single asset details
 * Access: Authenticated Users
 */
export async function GET(request, { params }) {
    try {
        await requireAuth();
        await connectDB();

        const { id } = await params;

        const asset = await Asset.findById(id)
            .populate('category', 'name')
            .populate('location', 'name')
            .populate('createdBy', 'name');

        if (!asset) {
            return NextResponse.json(
                { error: 'Asset not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ data: asset });

    } catch (error) {
        console.error('Asset GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch asset' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/assets/[id]
 * Update asset details
 * Access: Admin (all fields), Manager (location/status only)
 */
export async function PUT(request, { params }) {
    try {
        await connectDB();
        const session = await auth();

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const role = session.user.role;
        const { id } = await params;
        const body = await request.json();

        // Find asset
        const asset = await Asset.findById(id);
        if (!asset) {
            return NextResponse.json(
                { error: 'Asset not found' },
                { status: 404 }
            );
        }

        // Apply Permission Logic
        if (role === 'Admin') {
            // Admin can update everything
            Object.assign(asset, body);
        } else if (role === 'Manager') {
            // Manager can ONLY update location and status
            if (body.location) asset.location = body.location;
            if (body.status) asset.status = body.status;

            // If they try to update other fields, we can either ignore or error.
            // For better UX, we'll silently ignore other fields or assume the UI handles it, 
            // but strict security validation is good practice.
            // Let's ensure critical fields are not touched if sent.

            // However, typical behavior is "update what's allowed". 
            // Note: If body contains other fields, they are ignored here effectively 
            // because we strictly explicitly assign only allowed fields for Manager.
            // But wait, `Object.assign` above was for Admin. 
            // For Manager, I am manually assigning.

        } else {
            return NextResponse.json(
                { error: 'Forbidden: Viewers cannot update assets' },
                { status: 403 }
            );
        }

        await asset.save();

        // Re-fetch to populate references for return
        const updatedAsset = await Asset.findById(id)
            .populate('category', 'name')
            .populate('location', 'name');

        return NextResponse.json({
            message: 'Asset updated successfully',
            data: updatedAsset
        });

    } catch (error) {
        console.error('Asset PUT error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update asset' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/assets/[id]
 * Delete asset
 * Access: Admin only
 */
export async function DELETE(request, { params }) {
    try {
        // Ensure user is Admin
        await requireAdmin();
        await connectDB();

        const { id } = await params;

        // Find and delete asset
        const asset = await Asset.findByIdAndDelete(id);

        if (!asset) {
            return NextResponse.json(
                { error: 'Asset not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Asset deleted successfully'
        });

    } catch (error) {
        console.error('Asset DELETE error:', error);
        return NextResponse.json(
            { error: 'Failed to delete asset' },
            { status: 500 }
        );
    }
}
