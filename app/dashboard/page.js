'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Link from 'next/link';
import Button from '../../components/ui/Button';

export default function DashboardPage() {
    const { data: session } = useSession();
    const [stats, setStats] = useState({
        assets: 0,
        categories: 0,
        locations: 0,
        users: 0,
        lowStock: 0,
        totalValue: 0
    });
    const [recentAssets, setRecentAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // In a real app, we would have a dedicated dashboard API
                // For now, we'll fetch data from individual endpoints
                const [assetsRes, categoriesRes, locationsRes] = await Promise.all([
                    fetch('/api/assets?limit=5'),
                    fetch('/api/categories'),
                    fetch('/api/locations')
                ]);

                const assetsData = await assetsRes.json();
                const categoriesData = await categoriesRes.json();
                const locationsData = await locationsRes.json();

                // Calculate stats
                const assets = assetsData.data || [];
                const totalAssets = assetsData.pagination?.total || 0;

                // Fetch low stock count
                const lowStockRes = await fetch('/api/reports/low-stock');
                const lowStockData = await lowStockRes.json();

                setStats({
                    assets: totalAssets,
                    categories: categoriesData.data?.length || 0,
                    locations: locationsData.data?.length || 0,
                    lowStock: lowStockData.data?.length || 0,
                });

                setRecentAssets(assets);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (session) {
            fetchDashboardData();
        }
    }, [session]);

    const statCards = [
        {
            title: 'Total Assets',
            value: stats.assets,
            icon: (
                <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
            ),
            color: 'bg-indigo-100',
            link: '/dashboard/assets'
        },
        {
            title: 'Categories',
            value: stats.categories,
            icon: (
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
            ),
            color: 'bg-purple-100',
            link: '/dashboard/categories'
        },
        {
            title: 'Locations',
            value: stats.locations,
            icon: (
                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
            color: 'bg-emerald-100',
            link: '/dashboard/locations'
        },
        {
            title: 'Low Stock Alerts',
            value: stats.lowStock,
            icon: (
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            ),
            color: 'bg-red-100',
            link: '/dashboard/reports'
        },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
                    <p className="text-slate-500">Welcome back, {session?.user?.name}</p>
                </div>
                <div className="flex space-x-2">
                    {session?.user?.role === 'Admin' && (
                        <Link
                            href="/dashboard/assets/new"
                            className="btn-primary flex items-center"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Add Asset
                        </Link>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <Link href={stat.link} key={index}>
                        <Card className="card-hover h-full flex items-center p-6">
                            <div className={`p-4 rounded-xl ${stat.color} mr-4`}>
                                {stat.icon}
                            </div>
                            <div>
                                <p className="text-slate-500 text-sm font-medium">{stat.title}</p>
                                {isLoading ? (
                                    <div className="h-8 w-16 bg-slate-200 rounded animate-pulse mt-1"></div>
                                ) : (
                                    <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
                                )}
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Recent Assets" className="h-full">
                    {isLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse"></div>
                            ))}
                        </div>
                    ) : recentAssets.length > 0 ? (
                        <div className="space-y-4">
                            {recentAssets.map((asset) => (
                                <div key={asset._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                                    <div className="flex items-center">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold mr-4">
                                            {asset.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-slate-800">{asset.name}</h4>
                                            <p className="text-xs text-slate-500">{asset.serialNumber}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${asset.status === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                                            asset.status === 'In Use' ? 'bg-blue-100 text-blue-800' :
                                                asset.status === 'In Repair' ? 'bg-amber-100 text-amber-800' :
                                                    'bg-red-100 text-red-800'
                                            }`}>
                                            {asset.status}
                                        </span>
                                        <p className="text-xs text-slate-500 mt-1">{new Date(asset.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                            <div className="pt-2 text-center">
                                <Link href="/dashboard/assets" className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                                    View All Assets &rarr;
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-500">
                            No assets found. Start by adding one!
                        </div>
                    )}
                </Card>

                <Card title="Quick Actions" className="h-full">
                    <div className="grid grid-cols-2 gap-4">
                        {session?.user?.role === 'Admin' && (
                            <Link href="/dashboard/assets/new" className="p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors flex flex-col items-center justify-center text-center group">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-indigo-600 shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                    </svg>
                                </div>
                                <span className="font-medium text-slate-700">Add Asset</span>
                            </Link>
                        )}

                        {session?.user?.role !== 'Viewer' && (
                            <Link href="/dashboard/reports" className="p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors flex flex-col items-center justify-center text-center group">
                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <span className="font-medium text-slate-700">View Reports</span>
                            </Link>
                        )}

                        <Link href="/dashboard/categories" className="p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors flex flex-col items-center justify-center text-center group">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-purple-600 shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                            </div>
                            <span className="font-medium text-slate-700">Categories</span>
                        </Link>

                        <Link href="/dashboard/locations" className="p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors flex flex-col items-center justify-center text-center group">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                            </div>
                            <span className="font-medium text-slate-700">Locations</span>
                        </Link>
                    </div>
                </Card>
            </div>
        </div>
    );
}
