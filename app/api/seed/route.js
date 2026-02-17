import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import Category from '../../../models/Category';
import Location from '../../../models/Location';
import Asset from '../../../models/Asset';

/**
 * GET /api/seed
 * Initialize database with sample data
 * Creates admin user, categories, locations, and sample assets
 * Only runs if database is empty
 */
export async function GET() {
    try {
        // Connect to database
        await connectDB();

        // Check if data already exists
        const userCount = await User.countDocuments();
        if (userCount > 0) {
            return NextResponse.json(
                { message: 'Database already seeded' },
                { status: 200 }
            );
        }

        // Create admin user
        const adminPassword = await bcrypt.hash('Admin@123', 10);
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@inventory.com',
            password: adminPassword,
            role: 'Admin',
        });

        // Create manager user
        const managerPassword = await bcrypt.hash('Manager@123', 10);
        const manager = await User.create({
            name: 'Manager User',
            email: 'manager@inventory.com',
            password: managerPassword,
            role: 'Manager',
        });

        // Create viewer user
        const viewerPassword = await bcrypt.hash('Viewer@123', 10);
        const viewer = await User.create({
            name: 'Viewer User',
            email: 'viewer@inventory.com',
            password: viewerPassword,
            role: 'Viewer',
        });

        // Create categories
        const categories = await Category.insertMany([
            {
                name: 'IT Equipment',
                description: 'Computers, laptops, servers, and networking equipment',
                lowStockThreshold: 5,
            },
            {
                name: 'Office Furniture',
                description: 'Desks, chairs, cabinets, and other office furniture',
                lowStockThreshold: 10,
            },
            {
                name: 'Tools',
                description: 'Hand tools, power tools, and equipment',
                lowStockThreshold: 15,
            },
            {
                name: 'Vehicles',
                description: 'Company vehicles and transportation equipment',
                lowStockThreshold: 2,
            },
        ]);

        // Create locations
        const locations = await Location.insertMany([
            {
                name: 'Office A',
                description: 'Main office building - Floor 1',
            },
            {
                name: 'Office B',
                description: 'Main office building - Floor 2',
            },
            {
                name: 'Warehouse 1',
                description: 'Primary storage warehouse',
            },
            {
                name: 'Remote Employee',
                description: 'Assets assigned to remote workers',
            },
        ]);

        // Create sample assets
        const assets = await Asset.insertMany([
            {
                name: 'Dell Laptop XPS 15',
                serialNumber: 'DL-XPS-001',
                category: categories[0]._id,
                purchaseDate: new Date('2024-01-15'),
                location: locations[0]._id,
                status: 'In Use',
                quantity: 1,
                notes: 'Assigned to development team',
                createdBy: admin._id,
            },
            {
                name: 'HP Desktop Computer',
                serialNumber: 'HP-DT-002',
                category: categories[0]._id,
                purchaseDate: new Date('2024-02-20'),
                location: locations[1]._id,
                status: 'Available',
                quantity: 3,
                notes: 'Available for new hires',
                createdBy: admin._id,
            },
            {
                name: 'Office Desk - Standing',
                serialNumber: 'OD-STD-003',
                category: categories[1]._id,
                purchaseDate: new Date('2023-11-10'),
                location: locations[0]._id,
                status: 'In Use',
                quantity: 5,
                notes: 'Ergonomic standing desks',
                createdBy: admin._id,
            },
            {
                name: 'Ergonomic Office Chair',
                serialNumber: 'CH-ERG-004',
                category: categories[1]._id,
                purchaseDate: new Date('2023-12-05'),
                location: locations[1]._id,
                status: 'Available',
                quantity: 8,
                notes: 'Herman Miller Aeron chairs',
                createdBy: admin._id,
            },
            {
                name: 'Power Drill Set',
                serialNumber: 'PD-SET-005',
                category: categories[2]._id,
                purchaseDate: new Date('2024-03-01'),
                location: locations[2]._id,
                status: 'Available',
                quantity: 4,
                notes: 'Includes battery and charger',
                createdBy: admin._id,
            },
            {
                name: 'Network Router Cisco',
                serialNumber: 'NR-CSC-006',
                category: categories[0]._id,
                purchaseDate: new Date('2023-10-15'),
                location: locations[0]._id,
                status: 'In Use',
                quantity: 2,
                notes: 'Main office network infrastructure',
                createdBy: admin._id,
            },
            {
                name: 'MacBook Pro 16"',
                serialNumber: 'MB-PRO-007',
                category: categories[0]._id,
                purchaseDate: new Date('2024-04-10'),
                location: locations[3]._id,
                status: 'In Use',
                quantity: 1,
                notes: 'Remote developer laptop',
                createdBy: admin._id,
            },
            {
                name: 'Filing Cabinet',
                serialNumber: 'FC-MET-008',
                category: categories[1]._id,
                purchaseDate: new Date('2023-09-20'),
                location: locations[1]._id,
                status: 'In Repair',
                quantity: 2,
                notes: 'Lock mechanism needs repair',
                createdBy: admin._id,
            },
        ]);

        return NextResponse.json(
            {
                message: 'Database seeded successfully',
                data: {
                    users: {
                        admin: { email: 'admin@inventory.com', password: 'Admin@123' },
                        manager: { email: 'manager@inventory.com', password: 'Manager@123' },
                        viewer: { email: 'viewer@inventory.com', password: 'Viewer@123' },
                    },
                    stats: {
                        users: 3,
                        categories: categories.length,
                        locations: locations.length,
                        assets: assets.length,
                    },
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Seed error:', error);
        return NextResponse.json(
            { error: 'Failed to seed database', details: error.message },
            { status: 500 }
        );
    }
}
