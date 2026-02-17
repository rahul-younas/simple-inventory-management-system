import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Asset from '../../../models/Asset';
import { requireAuth, requireAdmin } from '../../../lib/auth-utils';

/**
 * GET /api/assets
 * List all assets with search, filtering, and pagination
 * Access: Authenticated Users (Admin, Manager, Viewer)
 */
export async function GET(request) {
    try {
        // Ensure user is authenticated
        await requireAuth();

        // Connect to database
        await connectDB();

        // Parse query parameters
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');
        const category = searchParams.get('category');
        const location = searchParams.get('location');
        const status = searchParams.get('status');
        const sort = searchParams.get('sort') || '-createdAt';
        const page = parseInt(searchParams.get('page')) || 1;
        const limit = parseInt(searchParams.get('limit')) || 10;
        const skip = (page - 1) * limit;

        // Build query
        const query = {};

        // Search by name or serial number
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { serialNumber: { $regex: search, $options: 'i' } },
            ];
        }

        // Filter by category
        if (category) {
            query.category = category;
        }

        // Filter by location
        if (location) {
            query.location = location;
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Execute query with pagination
        const assets = await Asset.find(query)
            .populate('category', 'name')
            .populate('location', 'name')
            .populate('createdBy', 'name')
            .sort(sort)
            .skip(skip)
            .limit(limit);

        // Get total count for pagination
        const total = await Asset.countDocuments(query);

        return NextResponse.json({
            data: assets,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Assets GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch assets' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/assets
 * Create a new asset
 * Access: Admin only
 */
export async function POST(request) {
    try {
        // Ensure user is Admin
        const user = await requireAdmin();

        // Parse request body
        const body = await request.json();

        // Connect to database
        await connectDB();

        // Check for duplicate serial number
        const existingAsset = await Asset.findOne({ serialNumber: body.serialNumber });
        if (existingAsset) {
            return NextResponse.json(
                { error: 'Asset with this serial number already exists' },
                { status: 400 }
            );
        }

        // Create new asset
        const asset = await Asset.create({
            ...body,
            createdBy: user.id,
        });

        return NextResponse.json(
            { message: 'Asset created successfully', data: asset },
            { status: 201 }
        );
    } catch (error) {
        console.error('Assets POST error:', error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            return NextResponse.json(
                { error: Object.values(error.errors).map(e => e.message).join(', ') },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to create asset' },
            { status: 500 }
        );
    }
}
