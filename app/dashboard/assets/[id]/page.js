'use client';

import { useState, useEffect, use } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AssetForm from '../../../../components/assets/AssetForm';

export default function EditAssetPage({ params }) {
    const { id } = use(params);
    const { data: session, status } = useSession();
    const router = useRouter();
    const [asset, setAsset] = useState(null);
    const [categories, setCategories] = useState([]);
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Redirect if viewer
        if (status === 'authenticated' && session?.user?.role === 'Viewer') {
            router.push('/dashboard/assets');
            return;
        }

        const fetchData = async () => {
            try {
                const [assetRes, categoriesRes, locationsRes] = await Promise.all([
                    fetch(`/api/assets/${id}`),
                    fetch('/api/categories'),
                    fetch('/api/locations')
                ]);

                if (!assetRes.ok) {
                    throw new Error('Asset not found');
                }

                const assetData = await assetRes.json();
                const categoriesData = await categoriesRes.json();
                const locationsData = await locationsRes.json();

                setAsset(assetData.data);
                setCategories(categoriesData.data || []);
                setLocations(locationsData.data || []);
            } catch (error) {
                console.error('Failed to fetch data', error);
                router.push('/dashboard/assets');
            } finally {
                setIsLoading(false);
            }
        };

        if (status === 'authenticated') {
            fetchData();
        }
    }, [status, session, router, id]);

    if (status === 'loading' || isLoading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (session?.user?.role === 'Viewer') {
        return null; // Will redirect in useEffect
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Edit Asset</h1>
                <p className="text-slate-500">Update inventory item details</p>
            </div>

            {asset && (
                <AssetForm
                    initialData={asset}
                    categories={categories}
                    locations={locations}
                    isEdit={true}
                    userRole={session?.user?.role}
                />
            )}
        </div>
    );
}
