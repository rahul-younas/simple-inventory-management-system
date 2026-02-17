import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import Asset from '../../../../models/Asset';
import Category from '../../../../models/Category';
import { requireAuth } from '../../../../lib/auth-utils';

/**
 * GET /api/reports/low-stock
 * Generate report of categories with assets below threshold
 * Access: Authenticated Users
 */
export async function GET() {
    try {
        await requireAuth();
        await connectDB();

        // Get all categories with their thresholds
        const categories = await Category.find();

        const report = [];

        for (const category of categories) {
            // Aggregate assets by status for this category
            const result = await Asset.aggregate([
                { $match: { category: category._id } },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: '$quantity' }
                    }
                }
            ]);

            // Initialize counts
            let available = 0;
            let inUse = 0;
            let inRepair = 0;
            let retired = 0;

            // Parse aggregation result
            result.forEach(item => {
                const count = item.count || 0;
                switch (item._id) {
                    case 'Available': available = count; break;
                    case 'In Use': inUse = count; break;
                    case 'In Repair': inRepair = count; break;
                    case 'Retired': retired = count; break;
                }
            });

            // Total Active Stock (excluding Retired)
            // This is a better metric for "Do we have enough physical assets?"
            // OR should it be just Available? 
            // Usually "Low Stock" means "We need to buy more".
            // If everything is In Use, we might not need more unless demand increases.
            // If everything is Retired, we definitely need more.
            // Let's use (Available + In Use + In Repair) as the "Existing Stock" count against the threshold.
            const totalActiveStock = available + inUse + inRepair;

            // Check if below threshold
            // We'll also flag if Available is 0, even if total is high, as a "Critical" warning?
            // For now, stick to the main threshold logic but based on Active stock.
            if (totalActiveStock <= category.lowStockThreshold) {
                report.push({
                    categoryId: category._id,
                    categoryName: category.name,
                    currentStock: totalActiveStock,
                    available,
                    inUse,
                    inRepair,
                    retired,
                    threshold: category.lowStockThreshold,
                    status: totalActiveStock === 0 ? 'Critical' : 'Low Stock',
                    deficit: category.lowStockThreshold - totalActiveStock
                });
            }
        }

        return NextResponse.json({ data: report });
    } catch (error) {
        console.error('Low Stock Report GET error:', error);
        return NextResponse.json(
            { error: 'Failed to generate report' },
            { status: 500 }
        );
    }
}
