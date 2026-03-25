import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Leaves = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [formData, setFormData] = useState({
        employee_id: user?.employee_id || '',
        leave_type: 'sick',
        start_date: '',
        end_date: '',
        reason: ''
    });

    const fetchLeaves = useCallback(async () => {
        try {
            const url = user?.role === 'admin' ? '/leaves' : `/leaves?employee_id=${user?.employee_id}`;
            const response = await api.get(url);
            setLeaves(response.data.data || []);
        } catch (error) {
            console.error('Error fetching leaves:', error);
        }
    }, [user]);

    const fetchEmployees = useCallback(async () => {
        try {
            const response = await api.get('/employees?limit=100');
            setEmployees(response.data.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    }, []);

    useEffect(() => {
        fetchLeaves();
        if (user?.role === 'admin') {
            fetchEmployees();
        }
    }, [user, fetchLeaves, fetchEmployees]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            // Staff-க்கு employee_id இல்லன்னா validate பண்ணு
            if (user?.role !== 'admin' && !user?.employee_id) {
                setMessage({
                    type: 'error',
                    text: 'Your account is not linked to an employee record. Please contact admin.'
                });
                setShowModal(false);
                return;
            }
            await api.post('/leaves', formData);
            setMessage({ type: 'success', text: 'Leave application submitted successfully' });
            setShowModal(false);
            setFormData({
                employee_id: user?.employee_id || '',
                leave_type: 'sick',
                start_date: '',
                end_date: '',
                reason: ''
            });
            fetchLeaves();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Error submitting leave application'
            });
        } finally {
            setLoading(false);
        }
    };

    const updateLeaveStatus = async (leaveId, status, remarks = '') => {
        try {
            await api.put(`/leaves/${leaveId}/status`, {
                status,
                admin_remarks: remarks
            });
            setMessage({ type: 'success', text: `Leave ${status} successfully` });
            fetchLeaves();
        } catch (error) {
            setMessage({ type: 'error', text: 'Error updating leave status' });
        }
    };



    const handleOpenModal = () => {
        // Staff-க்கு employee record இல்லன்னா error காட்டு
        if (user?.role !== 'admin' && !user?.employee_id) {
            setMessage({
                type: 'error',
                text: 'Your user account is not linked to an employee record. Please ask admin to link your account.'
            });
            return;
        }
        setShowModal(true);
    };

    const pendingCount = leaves.filter(l => l.status === 'pending').length;
    const approvedCount = leaves.filter(l => l.status === 'approved').length;
    const rejectedCount = leaves.filter(l => l.status === 'rejected').length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Leave Management</h1>
                        <p className="text-gray-600 mt-2">Manage employee leave requests and approvals</p>
                    </div>
                    <button
                        onClick={handleOpenModal}
                        className="btn-primary"
                    >
                        <svg className="h-5 w-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Apply for Leave
                    </button>
                </div>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
                    <p className="text-sm opacity-90">Pending</p>
                    <p className="text-3xl font-bold mt-2">{pendingCount}</p>
                </div>
                <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <p className="text-sm opacity-90">Approved</p>
                    <p className="text-3xl font-bold mt-2">{approvedCount}</p>
                </div>
                <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
                    <p className="text-sm opacity-90">Rejected</p>
                    <p className="text-3xl font-bold mt-2">{rejectedCount}</p>
                </div>
            </div>

            {/* Leave Requests */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Leave Requests</h3>
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead className="table-header">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leave Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">End Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                {user?.role === 'admin' && (
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="table-body">
                            {leaves.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                                        No leave requests found
                                    </td>
                                </tr>
                            ) : (
                                leaves.map((leave) => (
                                    <tr key={leave.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm font-medium text-gray-900">
                                                {leave.employee_name || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="badge badge-info capitalize">
                                                {leave.leave_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(leave.start_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(leave.end_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                                            {leave.reason}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${leave.status === 'approved' ? 'badge-success' :
                                                leave.status === 'rejected' ? 'badge-danger' :
                                                    'badge-warning'
                                                }`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        {user?.role === 'admin' && (
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                {leave.status === 'pending' && (
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => updateLeaveStatus(leave.id, 'approved')}
                                                            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => updateLeaveStatus(leave.id, 'rejected')}
                                                            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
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

            {/* Apply Leave Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Apply for Leave</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {user?.role === 'admin' && (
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
                            )}
                            <div>
                                <label className="label">Leave Type</label>
                                <select
                                    required
                                    className="input-field"
                                    value={formData.leave_type}
                                    onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
                                >
                                    <option value="sick">Sick Leave</option>
                                    <option value="casual">Casual Leave</option>
                                    <option value="vacation">Vacation</option>
                                    <option value="emergency">Emergency</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    className="input-field"
                                    value={formData.start_date}
                                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label">End Date</label>
                                <input
                                    type="date"
                                    required
                                    className="input-field"
                                    value={formData.end_date}
                                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="label">Reason</label>
                                <textarea
                                    required
                                    rows="3"
                                    className="input-field"
                                    value={formData.reason}
                                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                    placeholder="Explain the reason for your leave..."
                                />
                            </div>
                            <div className="flex space-x-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 btn-primary disabled:opacity-50"
                                >
                                    {loading ? 'Submitting...' : 'Submit Application'}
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

export default Leaves;
