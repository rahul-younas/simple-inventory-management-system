'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AssetTable from '../../../components/assets/AssetTable';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

function AssetsContent() {
    const { data: session } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();

    const [assets, setAssets] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [categories, setCategories] = useState([]);
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Filter states
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [category, setCategory] = useState(searchParams.get('category') || '');
    const [location, setLocation] = useState(searchParams.get('location') || '');
    const [status, setStatus] = useState(searchParams.get('status') || '');
    const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                // Build query string
                const params = new URLSearchParams();
                if (search) params.append('search', search);
                if (category) params.append('category', category);
                if (location) params.append('location', location);
                if (status) params.append('status', status);
                params.append('page', page);
                params.append('limit', 10);

                const [assetsRes, categoriesRes, locationsRes] = await Promise.all([
                    fetch(`/api/assets?${params.toString()}`),
                    fetch('/api/categories'),
                    fetch('/api/locations')
                ]);

                const assetsData = await assetsRes.json();
                const categoriesData = await categoriesRes.json();
                const locationsData = await locationsRes.json();

                setAssets(assetsData.data || []);
                setPagination(assetsData.pagination);
                setCategories(categoriesData.data || []);
                setLocations(locationsData.data || []);
            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (session) {
            fetchData();
        }
    }, [session, search, category, location, status, page]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1); // Reset to first page on new search
        // Trigger effect by updating state
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const response = await fetch(`/api/assets/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error('Failed to delete asset');
        }

        // Refresh data
        const newAssets = assets.filter(a => a._id !== id);
        setAssets(newAssets);
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        setLocation('');
        setStatus('');
        setPage(1);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Assets</h1>
                    <p className="text-slate-500">Manage your inventory items</p>
                </div>
                {session?.user?.role === 'Admin' && (
                    <Link href="/dashboard/assets/new">
                        <Button className="flex items-center cursor-pointer">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Add New Asset
                        </Button>
                    </Link>
                )}
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="lg:col-span-2">
                        <Input
                            placeholder="Search by name or serial number..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Select
                        placeholder="All Categories"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        options={categories.map(c => ({ value: c._id, label: c.name }))}
                    />
                    <Select
                        placeholder="All Locations"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        options={locations.map(l => ({ value: l._id, label: l.name }))}
                    />
                    <Select
                        placeholder="All Statuses"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        options={[
                            { value: 'Available', label: 'Available' },
                            { value: 'In Use', label: 'In Use' },
                            { value: 'In Repair', label: 'In Repair' },
                            { value: 'Retired', label: 'Retired' },
                        ]}
                    />
                </form>
                {(search || category || location || status) && (
                    <div className="mt-4 flex justify-end">
                        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-slate-500">
                             Clear Filters
                        </Button>
                    </div>
                )}
            </div>

            <AssetTable
                assets={assets}
                pagination={pagination}
                onPageChange={handlePageChange}
                onDelete={handleDelete}
                userRole={session?.user?.role}
                isLoading={isLoading}
            />
        </div>
    );
}

export default function AssetsPage() {
    return (
        <Suspense fallback={
            <div className="flex h-[50vh] items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-800"></div>
            </div>
        }>
            <AssetsContent />
        </Suspense>
    );
}
