'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';

export default function LocationsPage() {
    const { data: session } = useSession();
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const isAdmin = session?.user?.role === 'Admin';

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        try {
            const response = await fetch('/api/locations');
            const data = await response.json();
            setLocations(data.data || []);
        } catch (error) {
            toast.error('Failed to fetch locations');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLocations();
    }, []);



    const handleDelete = async (id) => {
        if (!confirm('Are you sure? This will delete the location.')) return;

        try {
            const response = await fetch(`/api/locations/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete location');
            }

            toast.success('Location deleted');
            fetchLocations();
        } catch (error) {
            toast.error(error.message);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Locations</h1>
                    <p className="text-slate-500">Manage asset locations</p>
                </div>
                {isAdmin && (
                    <Link href="/dashboard/locations/new">
                        <Button
                            className='cursor-pointer'
                        >
                            Add Location
                        </Button>
                    </Link>
                )}
            </div>

            <Card noPadding>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Description</th>
                                {isAdmin && <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {isLoading ? (
                                [...Array(3)].map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-48"></div></td>
                                        {isAdmin && <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-16 ml-auto"></div></td>}
                                    </tr>
                                ))
                            ) : locations.length === 0 ? (
                                <tr><td colSpan="3" className="px-6 py-4 text-center text-slate-500">No locations found</td></tr>
                            ) : (
                                locations.map((location) => (
                                    <tr key={location._id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{location.name}</td>
                                        <td className="px-6 py-4 text-slate-500">{location.description}</td>
                                        {isAdmin && (
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <Link href={`/dashboard/locations/${location._id}`} className="mr-4">
                                                    <button className="text-indigo-600 hover:text-indigo-900 cursor-pointer">
                                                        Edit
                                                    </button>
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(location._id)}
                                                    className="text-red-600 hover:text-red-900 cursor-pointer"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>


        </div>
    );
}
