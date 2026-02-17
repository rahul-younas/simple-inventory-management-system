'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AssetForm from '../../../../components/assets/AssetForm';

export default function NewAssetPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Redirect if not admin
        if (status === 'authenticated' && session?.user?.role !== 'Admin') {
            router.push('/dashboard/assets');
            return;
        }

        const fetchData = async () => {
            try {
                const [categoriesRes, locationsRes] = await Promise.all([
                    fetch('/api/categories'),
                    fetch('/api/locations')
                ]);

                const categoriesData = await categoriesRes.json();
                const locationsData = await locationsRes.json();

                setCategories(categoriesData.data || []);
                setLocations(locationsData.data || []);
            } catch (error) {
                console.error('Failed to fetch form data', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (status === 'authenticated') {
            fetchData();
        }
    }, [status, session, router]);

    if (status === 'loading' || isLoading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (session?.user?.role !== 'Admin') {
        return null; // Will redirect in useEffect
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Add New Asset</h1>
                <p className="text-slate-500">Create a new inventory item</p>
            </div>

            <AssetForm
                categories={categories}
                locations={locations}
                userRole={session?.user?.role}
            />
        </div>
    );
}
