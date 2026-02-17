'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Card from '../ui/Card';

export default function AssetForm({ initialData, categories, locations, isEdit = false, userRole }) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        serialNumber: '',
        category: '',
        location: '',
        status: 'Available',
        quantity: 1,
        purchaseDate: new Date().toISOString().split('T')[0],
        notes: '',
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                serialNumber: initialData.serialNumber || '',
                category: initialData.category?._id || initialData.category || '',
                location: initialData.location?._id || initialData.location || '',
                status: initialData.status || 'Available',
                quantity: initialData.quantity || 1,
                purchaseDate: initialData.purchaseDate ? new Date(initialData.purchaseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                notes: initialData.notes || '',
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const url = isEdit ? `/api/assets/${initialData._id}` : '/api/assets';
            const method = isEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            toast.success(isEdit ? 'Asset updated successfully' : 'Asset created successfully');
            router.push('/dashboard/assets');
            router.refresh();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    // Role-based field disabling
    const isManager = userRole === 'Manager';
    const isViewer = userRole === 'Viewer';
    const isAdmin = userRole === 'Admin';

    const isFieldDisabled = (fieldName) => {
        if (isViewer) return true;
        if (isAdmin) return false;

        // Manager Logic
        if (isManager) {
            if (!isEdit) return true; // Managers cannot create assets
            // Managers can ONLY edit status, location, notes
            return !['status', 'location', 'notes'].includes(fieldName);
        }

        return true; // Default fallback
    };

    return (
        <Card>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                        id="name"
                        label="Asset Name"
                        value={formData.name}
                        onChange={handleChange}
                        disabled={isFieldDisabled('name')}
                        required
                    />

                    <Input
                        id="serialNumber"
                        label="Serial Number"
                        value={formData.serialNumber}
                        onChange={handleChange}
                        disabled={isFieldDisabled('serialNumber')}
                        required
                    />

                    <Select
                        id="category"
                        label="Category"
                        value={formData.category}
                        onChange={handleChange}
                        disabled={isFieldDisabled('category')}
                        options={categories.map(c => ({ value: c._id, label: c.name }))}
                        required
                    />

                    <Select
                        id="location"
                        label="Location"
                        value={formData.location}
                        onChange={handleChange}
                        disabled={isFieldDisabled('location')}
                        options={locations.map(l => ({ value: l._id, label: l.name }))}
                        required
                    />

                    <Select
                        id="status"
                        label="Status"
                        value={formData.status}
                        onChange={handleChange}
                        disabled={isFieldDisabled('status')}
                        options={[
                            { value: 'Available', label: 'Available' },
                            { value: 'In Use', label: 'In Use' },
                            { value: 'In Repair', label: 'In Repair' },
                            { value: 'Retired', label: 'Retired' },
                        ]}
                        required
                    />

                    <Input
                        id="quantity"
                        type="number"
                        label="Quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        disabled={isFieldDisabled('quantity')}
                        min="0"
                        required
                    />

                    <Input
                        id="purchaseDate"
                        type="date"
                        label="Purchase Date"
                        value={formData.purchaseDate}
                        onChange={handleChange}
                        disabled={isFieldDisabled('purchaseDate')}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1">
                        Notes
                    </label>
                    <textarea
                        id="notes"
                        rows="3"
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all disabled:bg-slate-100 disabled:text-slate-500"
                        value={formData.notes}
                        onChange={handleChange}
                        disabled={isFieldDisabled('notes')}
                    ></textarea>
                </div>

                {!isViewer && (
                    <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                        <Button
                            className='cursor-pointer'
                            variant="secondary"
                            onClick={(e) => {
                                e.preventDefault();
                                router.back();
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            className='cursor-pointer'
                            type="submit"
                            isLoading={isLoading}
                        >
                            {isEdit ? 'Update Asset' : 'Create Asset'}
                        </Button>
                    </div>
                )}
            </form>
        </Card>
    );
}
