import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import Location from '../../../models/Location';
import { requireAuth, requireAdmin } from '../../../lib/auth-utils';

/**
 * GET /api/locations
 * List all locations
 * Access: Authenticated Users
 */
export async function GET() {
    try {
        await requireAuth();
        await connectDB();

        const locations = await Location.find().sort('name');

        return NextResponse.json({ data: locations });
    } catch (error) {
        console.error('Locations GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch locations' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/locations
 * Create new location
 * Access: Admin only
 */
export async function POST(request) {
    try {
        await requireAdmin();
        const body = await request.json();

        await connectDB();

        // Check for duplicate
        const existingLocation = await Location.findOne({
            name: { $regex: new RegExp(`^${body.name}$`, 'i') }
        });

        if (existingLocation) {
            return NextResponse.json(
                { error: 'Location with this name already exists' },
                { status: 400 }
            );
        }

        const location = await Location.create(body);

        return NextResponse.json(
            { message: 'Location created successfully', data: location },
            { status: 201 }
        );
    } catch (error) {
        console.error('Locations POST error:', error);

        if (error.name === 'ValidationError') {
            return NextResponse.json(
                { error: Object.values(error.errors).map(e => e.message).join(', ') },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to create location' },
            { status: 500 }
        );
    }
}
