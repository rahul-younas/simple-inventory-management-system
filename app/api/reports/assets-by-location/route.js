import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Asset from '../../../../models/Asset';
import Location from '../../../../models/Location';
import { requireAuth } from '../../../../lib/auth-utils';

/**
 * GET /api/reports/assets-by-location
 * Generate report of assets grouped by location
 * Access: Authenticated Users
 */
export async function GET(request) {
    try {
        await requireAuth();
        await connectDB();

        const { searchParams } = new URL(request.url);
        const locationId = searchParams.get('location');

        let matchStage = {};
        if (locationId) {
            const mongoose = require('mongoose');
            matchStage = { location: new mongoose.Types.ObjectId(locationId) };
        }

        const report = await Asset.aggregate([
            { $match: matchStage },
            {
                $lookup: {
                    from: 'locations',
                    localField: 'location',
                    foreignField: '_id',
                    as: 'locationInfo'
                }
            },
            { $unwind: '$locationInfo' },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: '_id',
                    as: 'categoryInfo'
                }
            },
            { $unwind: '$categoryInfo' },
            {
                $group: {
                    _id: '$locationInfo.name',
                    locationId: { $first: '$locationInfo._id' },
                    totalAssets: { $sum: 1 },
                    totalValue: { $sum: '$quantity' }, // Assuming quantity represents items
                    assets: {
                        $push: {
                            name: '$name',
                            serialNumber: '$serialNumber',
                            category: '$categoryInfo.name',
                            status: '$status',
                            quantity: '$quantity'
                        }
                    }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        return NextResponse.json({ data: report });
    } catch (error) {
        console.error('Report GET error:', error);
        return NextResponse.json(
            { error: 'Failed to generate report' },
            { status: 500 }
        );
    }
}
