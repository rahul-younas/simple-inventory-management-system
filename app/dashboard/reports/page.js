'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Select from '../../../components/ui/Select';

export default function ReportsPage() {
    const { data: session } = useSession();
    const [activeTab, setActiveTab] = useState('location');
    const [reportData, setReportData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [locations, setLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState('');

    useEffect(() => {
        fetchLocations();
        fetchReport('location');
    }, []);

    const fetchLocations = async () => {
        try {
            const response = await fetch('/api/locations');
            const data = await response.json();
            setLocations(data.data || []);
        } catch (error) {
            console.error('Failed to fetch locations');
        }
    };

    const fetchReport = async (type, locationId = '') => {
        setIsLoading(true);
        try {
            let url = '';
            if (type === 'location') {
                url = `/api/reports/assets-by-location${locationId ? `?location=${locationId}` : ''}`;
            } else {
                url = '/api/reports/low-stock';
            }

            const response = await fetch(url);
            const data = await response.json();
            setReportData(data.data || []);
        } catch (error) {
            console.error('Failed to fetch report');
        } finally {
            setIsLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setReportData([]);
        fetchReport(tab, tab === 'location' ? selectedLocation : '');
    };

    const handleLocationChange = (e) => {
        const locationId = e.target.value;
        setSelectedLocation(locationId);
        if (activeTab === 'location') {
            fetchReport('location', locationId);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center print:hidden">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
                    <p className="text-slate-500">Generate and export inventory reports</p>
                </div>
                <Button onClick={handlePrint} variant="secondary" className="flex items-center cursor-pointer">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print Report
                </Button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:hidden">
                <div className="flex border-b border-slate-200">
                    <button
                        onClick={() => handleTabChange('location')}
                        className={`flex-1 py-4 text-center font-medium transition-colors ${activeTab === 'location'
                            ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600'
                            : 'text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        Assets by Location
                    </button>
                    <button
                        onClick={() => handleTabChange('low-stock')}
                        className={`flex-1 py-4 text-center font-medium transition-colors ${activeTab === 'low-stock'
                            ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600'
                            : 'text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        Low Stock Alerts
                    </button>
                </div>

                {activeTab === 'location' && (
                    <div className="p-4 bg-slate-50 border-b border-slate-200">
                        <div className="max-w-xs">
                            <Select
                                placeholder="All Locations"
                                value={selectedLocation}
                                onChange={handleLocationChange}
                                options={locations.map(l => ({ value: l._id, label: l.name }))}
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="print:block">
                <div className="hidden print:block mb-6">
                    <h1 className="text-2xl font-bold text-slate-900">
                        {activeTab === 'location' ? 'Assets by Location Report' : 'Low Stock Report'}
                    </h1>
                    <p className="text-slate-500">Generated on {new Date().toLocaleDateString()}</p>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {activeTab === 'location' ? (
                            reportData.length > 0 ? (
                                reportData.map((locationGroup) => (
                                    <Card key={locationGroup._id} title={`${locationGroup._id} (${locationGroup.totalAssets} assets)`} className="break-inside-avoid">
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-slate-200">
                                                <thead className="bg-slate-50">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Asset Name</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Serial Number</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Qty</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-slate-200">
                                                    {locationGroup.assets.map((asset, idx) => (
                                                        <tr key={idx}>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-slate-900">{asset.name}</td>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-500">{asset.serialNumber}</td>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-500">{asset.category}</td>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-500">{asset.status}</td>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-500">{asset.quantity}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </Card>
                                ))
                            ) : (
                                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                                    No assets found for the selected criteria.
                                </div>
                            )
                        ) : (
                            // Low Stock Report
                            <Card title="Low Stock Items">
                                {reportData.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-slate-200">
                                            <thead className="bg-slate-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Active Stock</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Breakdown</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Threshold</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Deficit</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-slate-200">
                                                {reportData.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{item.categoryName}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold">
                                                            {item.currentStock}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                                                            <div className="flex flex-col space-y-1">
                                                                <span className="text-emerald-600 font-medium">Available: {item.available}</span>
                                                                <span className="text-blue-600">In Use: {item.inUse}</span>
                                                                <span className="text-amber-600">In Repair: {item.inRepair}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.threshold}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-bold">-{item.deficit}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.status === 'Critical'
                                                                    ? 'bg-red-200 text-red-900 border border-red-300'
                                                                    : 'bg-red-100 text-red-800'
                                                                }`}>
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-slate-500">
                                        <svg className="mx-auto h-12 w-12 text-emerald-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <p className="text-lg font-medium text-slate-900">All Good!</p>
                                        <p>No low stock items found. All categories are above their thresholds.</p>
                                    </div>
                                )}
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
