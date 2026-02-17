import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Location from '../../../../models/Location';
import { requireAdmin } from '../../../../lib/auth-utils';

/**
 * GET /api/locations/[id]
 * Get single location details
 * Access: Admin only
 */
export async function GET(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;
        const location = await Location.findById(id);

        if (!location) {
            return NextResponse.json(
                { error: 'Location not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ data: location });

    } catch (error) {
        console.error('Location GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch location' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/locations/[id]
 * Update a location
 * Access: Admin only (or Manager? Task said Managers can update assignment, not location definition)
 * Plan said "Managers and Admins can update this assignment" referring to Asset's location.
 * Location DEFINITION management should be Admin only.
 */
export async function PUT(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;
        const body = await request.json();

        // Check if name is taken
        if (body.name) {
            const existingLocation = await Location.findOne({
                name: { $regex: new RegExp(`^${body.name}$`, 'i') },
                _id: { $ne: id }
            });

            if (existingLocation) {
                return NextResponse.json(
                    { error: 'Location with this name already exists' },
                    { status: 400 }
                );
            }
        }

        const location = await Location.findByIdAndUpdate(
            id,
            body,
            { new: true, runValidators: true }
        );

        if (!location) {
            return NextResponse.json(
                { error: 'Location not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Location updated successfully',
            data: location
        });

    } catch (error) {
        console.error('Location PUT error:', error);
        return NextResponse.json(
            { error: 'Failed to update location' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/locations/[id]
 * Delete a location
 * Access: Admin only
 */
export async function DELETE(request, { params }) {
    try {
        await requireAdmin();
        await connectDB();

        const { id } = await params;

        const location = await Location.findByIdAndDelete(id);

        if (!location) {
            return NextResponse.json(
                { error: 'Location not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Location deleted successfully'
        });

    } catch (error) {
        console.error('Location DELETE error:', error);
        return NextResponse.json(
            { error: 'Failed to delete location' },
            { status: 500 }
        );
    }
}
