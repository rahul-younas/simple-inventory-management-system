'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/Input';
import Select from '../../../../components/ui/Select';
import Card from '../../../../components/ui/Card';

export default function EditUserPage({ params }) {
    const { id } = use(params);
    const { data: session, status } = useSession();
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Viewer',
        isActive: true
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role !== 'Admin') {
            router.push('/dashboard/users');
            return;
        }

        const fetchData = async () => {
            try {
                const response = await fetch(`/api/users/${id}`);
                const data = await response.json();

                if (!response.ok) throw new Error(data.error || 'Failed to fetch user');

                setFormData({
                    name: data.data.name,
                    email: data.data.email,
                    password: '', // Don't populate password
                    role: data.data.role,
                    isActive: data.data.isActive
                });
            } catch (error) {
                toast.error(error.message);
                router.push('/dashboard/users');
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
            // Remove password if empty so it doesn't get updated
            const bodyData = { ...formData };
            if (!bodyData.password) {
                delete bodyData.password;
            }

            const response = await fetch(`/api/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update user');
            }

            toast.success('User updated successfully');
            router.push('/dashboard/users');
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
                <h1 className="text-2xl font-bold text-slate-800">Edit User</h1>
                <p className="text-slate-500">Update user account details</p>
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
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
                    <Input
                        label="New Password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        minLength={6}
                        placeholder="Leave blank to keep current password"
                    />
                    <Select
                        label="Role"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        options={[
                            { value: 'Admin', label: 'Admin' },
                            { value: 'Manager', label: 'Manager' },
                            { value: 'Viewer', label: 'Viewer' },
                        ]}
                    />

                    <div className="flex items-center mt-4">
                        <input
                            id="isActive"
                            type="checkbox"
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                            checked={formData.isActive}
                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        />
                        <label htmlFor="isActive" className="ml-2 block text-sm text-slate-900">
                            Active Account
                        </label>
                    </div>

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
                            Update User
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
