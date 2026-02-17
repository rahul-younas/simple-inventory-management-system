'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import Card from '../../../../components/ui/Card';

export default function EditCategoryPage({ params }) {
    const { id } = use(params);
    const { data: session, status } = useSession();
    const router = useRouter();
    const [formData, setFormData] = useState({ name: '', description: '', lowStockThreshold: 10 });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role !== 'Admin') {
            router.push('/dashboard/categories');
            return;
        }

        const fetchData = async () => {
            try {
                const response = await fetch(`/api/categories/${id}`);
                const data = await response.json();

                if (!response.ok) throw new Error(data.error || 'Failed to fetch category');

                setFormData({
                    name: data.data.name,
                    description: data.data.description || '',
                    lowStockThreshold: data.data.lowStockThreshold || 10
                });
            } catch (error) {
                toast.error(error.message);
                router.push('/dashboard/categories');
            } finally {
                setIsLoading(false);
            }
        };

        if (status === 'authenticated') {
            fetchData();
        }
    }, [status, session, router, id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await fetch(`/api/categories/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update category');
            }

            toast.success('Category updated successfully');
            router.push('/dashboard/categories');
            router.refresh();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (status === 'loading' || isLoading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (session?.user?.role !== 'Admin') return null;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Edit Category</h1>
                <p className="text-slate-500">Update category details</p>
            </div>

            <Card>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                    <Input
                        label="Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                    <Input
                        type="number"
                        label="Low Stock Threshold"
                        value={formData.lowStockThreshold}
                        onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                        min="0"
                        required
                    />

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button
                            variant="secondary"
                            className='cursor-pointer'
                            onClick={() => router.back()}
                            type="button"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className='cursor-pointer'
                            isLoading={isSubmitting}
                        >
                            Update Category
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
