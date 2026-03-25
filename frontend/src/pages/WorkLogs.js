import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const WorkLogs = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [filters, setFilters] = useState({
        date: '',
        employee_id: ''
    });

    // Form data
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        description: '',
        hours: '',
        employee_id: ''
    });

    useEffect(() => {
        fetchLogs();
        if (user?.role === 'admin') {
            fetchEmployees();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            let query = '/work-logs?';
            if (filters.date) query += `date=${filters.date}&`;
            if (filters.employee_id) query += `employee_id=${filters.employee_id}`;

            const response = await api.get(query);
            setLogs(response.data.data || []);
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/employees?limit=100');
            setEmployees(response.data.data || []);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/work-logs', formData);
            // Reset description/hours, keep date and employee (if admin)
            setFormData(prev => ({ ...prev, description: '', hours: '' }));
            fetchLogs();
        } catch (error) {
            console.error('Error saving log:', error);
            alert(error.response?.data?.message || 'Error saving log');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
                <h1 className="text-3xl font-bold text-gray-900">Daily Work Log</h1>
                <p className="text-gray-600 mt-2">Track your daily tasks and hours</p>
            </div>

            {/* Entry Form - Staff Only */}
            {user?.role !== 'admin' && (
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">New Entry</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="label">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="input-field"
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    max={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="label">Work Description</label>
                                <textarea
                                    required
                                    rows="2"
                                    className="input-field"
                                    placeholder="What did you work on today?"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label">Hours (Optional)</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    className="input-field"
                                    placeholder="e.g. 8"
                                    value={formData.hours}
                                    onChange={e => setFormData({ ...formData, hours: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn-primary"
                            >
                                {submitting ? 'Saving...' : 'Save Entry'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Filters (Admin Only) */}
            {user?.role === 'admin' && (
                <div className="card bg-gray-50 border border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">Filter Logs</h3>
                    <div className="flex flex-wrap gap-4 items-end">
                        <div className="w-full md:w-auto">
                            <label className="text-xs text-gray-500 mb-1 block">Employee</label>
                            <select
                                className="input-field w-full md:w-64"
                                value={filters.employee_id}
                                onChange={e => setFilters({ ...filters, employee_id: e.target.value })}
                            >
                                <option value="">All Employees</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="w-full md:w-auto">
                            <label className="text-xs text-gray-500 mb-1 block">Date</label>
                            <input
                                type="date"
                                className="input-field w-full md:w-auto"
                                value={filters.date}
                                onChange={e => setFilters({ ...filters, date: e.target.value })}
                            />
                        </div>
                        {(filters.date || filters.employee_id) && (
                            <button
                                onClick={() => setFilters({ date: '', employee_id: '' })}
                                className="text-sm text-red-600 hover:text-red-800 pb-3"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Logs Table */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Work History</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider border-r border-gray-200 w-32">Date</th>
                                {user?.role === 'admin' && (
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider border-r border-gray-200 w-48">Employee</th>
                                )}
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider border-r border-gray-200">Description</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-24">Hours</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={user?.role === 'admin' ? 4 : 3} className="px-6 py-8 text-center text-gray-500">
                                        Loading logs...
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={user?.role === 'admin' ? 4 : 3} className="px-6 py-8 text-center text-gray-500">
                                        No logs found
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 align-top font-medium">
                                            {new Date(log.date).toLocaleDateString()}
                                        </td>
                                        {user?.role === 'admin' && (
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 align-top">
                                                <div className="flex items-center">
                                                    {log.photo_url ? (
                                                        <img src={log.photo_url} alt="" className="h-8 w-8 rounded-full mr-2 object-cover border border-gray-200" />
                                                    ) : (
                                                        <div className="h-8 w-8 rounded-full bg-gray-200 mr-2 flex items-center justify-center text-xs font-bold text-gray-500">
                                                            {log.employee_name?.charAt(0)}
                                                        </div>
                                                    )}
                                                    <span className="font-medium">{log.employee_name || 'Unknown'}</span>
                                                </div>
                                            </td>
                                        )}
                                        <td className="px-6 py-4 text-sm text-gray-700 border-r border-gray-200 whitespace-pre-wrap leading-relaxed">
                                            {log.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 align-top">
                                            {log.hours ? `${log.hours}h` : '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default WorkLogs;
