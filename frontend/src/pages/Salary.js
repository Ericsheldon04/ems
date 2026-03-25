import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Salary = () => {
    const { user } = useAuth();
    const [employees, setEmployees] = useState([]);
    const [salaries, setSalaries] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [formData, setFormData] = useState({
        employee_id: '',
        month: new Date().toISOString().slice(0, 7),
        basic_salary: '',
        allowances: 0,
        deductions: 0
    });

    const fetchEmployees = useCallback(async () => {
        try {
            const response = await api.get('/employees?limit=100');
            setEmployees(response.data.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    }, []);

    const fetchSalaries = useCallback(async () => {
        try {
            const response = await api.get(`/salaries/month/${selectedMonth}`);
            setSalaries(response.data.data || []);
        } catch (error) {
            console.error('Error fetching salaries:', error);
        }
    }, [selectedMonth]);

    useEffect(() => {
        fetchEmployees();
        fetchSalaries();
    }, [selectedMonth, fetchEmployees, fetchSalaries]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const netSalary = parseFloat(formData.basic_salary) +
                parseFloat(formData.allowances) -
                parseFloat(formData.deductions);

            await api.post('/salaries', {
                ...formData,
                net_salary: netSalary
            });

            setMessage({ type: 'success', text: 'Salary record created successfully' });
            setShowModal(false);
            setFormData({
                employee_id: '',
                month: new Date().toISOString().slice(0, 7),
                basic_salary: '',
                allowances: 0,
                deductions: 0
            });
            fetchSalaries();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Error creating salary record'
            });
        } finally {
            setLoading(false);
        }
    };

    const updatePaymentStatus = async (salaryId, status) => {
        try {
            await api.put(`/salaries/${salaryId}/payment`, { payment_status: status });
            setMessage({ type: 'success', text: 'Payment status updated' });
            fetchSalaries();
        } catch (error) {
            setMessage({ type: 'error', text: 'Error updating payment status' });
        }
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(e => e.id === employeeId);
        return employee?.name || 'Unknown';
    };

    const totalSalary = salaries.reduce((sum, s) => sum + parseFloat(s.net_salary || 0), 0);
    const paidSalary = salaries
        .filter(s => s.payment_status === 'paid')
        .reduce((sum, s) => sum + parseFloat(s.net_salary || 0), 0);
    const unpaidSalary = salaries
        .filter(s => s.payment_status === 'unpaid')
        .reduce((sum, s) => sum + parseFloat(s.net_salary || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Salary Management</h1>
                        <p className="text-gray-600 mt-2">Manage employee salaries and payroll</p>
                    </div>
                    {user?.role === 'admin' && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="btn-primary"
                        >
                            <svg className="h-5 w-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Process Salary
                        </button>
                    )}
                </div>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Month Selector */}
            <div className="card">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Select Month</h3>
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="input-field w-auto"
                    />
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <p className="text-sm opacity-90">Total Salary</p>
                    <p className="text-3xl font-bold mt-2">₹{totalSalary.toLocaleString()}</p>
                </div>
                <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <p className="text-sm opacity-90">Paid</p>
                    <p className="text-3xl font-bold mt-2">₹{paidSalary.toLocaleString()}</p>
                </div>
                <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
                    <p className="text-sm opacity-90">Unpaid</p>
                    <p className="text-3xl font-bold mt-2">₹{unpaidSalary.toLocaleString()}</p>
                </div>
            </div>

            {/* Salary Records */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Salary Records</h3>
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead className="table-header">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Basic Salary</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Allowances</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deductions</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Salary</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                {user?.role === 'admin' && (
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="table-body">
                            {salaries.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                                        No salary records for this month
                                    </td>
                                </tr>
                            ) : (
                                salaries.map((salary) => (
                                    <tr key={salary.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm font-medium text-gray-900">
                                                {getEmployeeName(salary.employee_id)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            ₹{parseFloat(salary.basic_salary).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                                            +₹{parseFloat(salary.allowances).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                                            -₹{parseFloat(salary.deductions).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                            ₹{parseFloat(salary.net_salary).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${salary.payment_status === 'paid' ? 'badge-success' :
                                                salary.payment_status === 'pending' ? 'badge-warning' :
                                                    'badge-danger'
                                                }`}>
                                                {salary.payment_status}
                                            </span>
                                        </td>
                                        {user?.role === 'admin' && (
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                {salary.payment_status !== 'paid' && (
                                                    <button
                                                        onClick={() => updatePaymentStatus(salary.id, 'paid')}
                                                        className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                                                    >
                                                        Mark Paid
                                                    </button>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Process Salary Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Process Monthly Salary</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Employee</label>
                                <select
                                    required
                                    className="input-field"
                                    value={formData.employee_id}
                                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="label">Month</label>
                                <input
                                    type="month"
                                    required
                                    className="input-field"
                                    value={formData.month}
                                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label">Basic Salary</label>
                                <input
                                    type="number"
                                    required
                                    className="input-field"
                                    value={formData.basic_salary}
                                    onChange={(e) => setFormData({ ...formData, basic_salary: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label">Allowances</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.allowances}
                                    onChange={(e) => setFormData({ ...formData, allowances: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label">Deductions</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.deductions}
                                    onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                                />
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">Net Salary</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    ₹{(parseFloat(formData.basic_salary || 0) +
                                        parseFloat(formData.allowances || 0) -
                                        parseFloat(formData.deductions || 0)).toLocaleString()}
                                </p>
                            </div>
                            <div className="flex space-x-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 btn-primary disabled:opacity-50"
                                >
                                    {loading ? 'Processing...' : 'Process Salary'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Salary;
