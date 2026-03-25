import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Users = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [search, setSearch] = useState('');

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            setUsers(response.data.data);
        } catch (error) {
            console.error('Error fetching users:', error);
            setMessage({ type: 'error', text: 'Failed to fetch users' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleDelete = async (userId, username) => {
        if (!window.confirm(
            `⚠️ Delete User Account\n\nAre you sure you want to delete the user "${username}"?\n\nThis will permanently remove their login access.\nThis action cannot be undone!`
        )) return;

        setDeletingId(userId);
        setMessage({ type: '', text: '' });

        try {
            const response = await api.delete(`/users/${userId}`);
            setMessage({ type: 'success', text: response.data.message });
            fetchUsers(); // Refresh list
        } catch (error) {
            const errMsg = error.response?.data?.message || 'Failed to delete user';
            setMessage({ type: 'error', text: errMsg });
        } finally {
            setDeletingId(null);
        }
    };

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.employee_name?.toLowerCase().includes(search.toLowerCase())
    );

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric'
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
                        <p className="text-gray-600 mt-1">Manage all login accounts — view and delete users</p>
                    </div>
                    <div className="flex items-center gap-2 bg-primary-50 text-primary-700 px-4 py-2 rounded-lg">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="font-semibold">{users.length} Total Users</span>
                    </div>
                </div>
            </div>

            {/* Alert Message */}
            {message.text && (
                <div className={`p-4 rounded-xl border-l-4 flex items-center gap-3 ${message.type === 'success'
                        ? 'bg-green-50 border-green-500 text-green-800'
                        : 'bg-red-50 border-red-500 text-red-800'
                    }`}>
                    {message.type === 'success' ? (
                        <svg className="h-5 w-5 text-green-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    ) : (
                        <svg className="h-5 w-5 text-red-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    )}
                    <p className="text-sm font-medium">{message.text}</p>
                    <button onClick={() => setMessage({ type: '', text: '' })} className="ml-auto text-gray-400 hover:text-gray-600">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            )}

            {/* Search */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        className="input-field pl-10"
                        placeholder="Search by User ID, email, or employee name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Users Table */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="spinner"></div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead className="table-header">
                            <tr>
                                <th className="table-header-cell">#</th>
                                <th className="table-header-cell">User ID</th>
                                <th className="table-header-cell">Email</th>
                                <th className="table-header-cell">Role</th>
                                <th className="table-header-cell">Linked Employee</th>
                                <th className="table-header-cell">Created</th>
                                <th className="table-header-cell">Action</th>
                            </tr>
                        </thead>
                        <tbody className="table-body">
                            {filteredUsers.map((u) => {
                                const isCurrentUser = u.id === currentUser?.id;
                                const isMainAdmin = u.username === 'admin' && u.role === 'admin';
                                const canDelete = !isCurrentUser && !isMainAdmin;

                                return (
                                    <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${isCurrentUser ? 'bg-blue-50' : ''}`}>
                                        <td className="table-cell text-gray-500 font-mono text-sm">{u.id}</td>
                                        <td className="table-cell">
                                            <div className="flex items-center gap-2">
                                                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold uppercase text-sm shrink-0">
                                                    {u.username.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-gray-900">{u.username}</div>
                                                    {isCurrentUser && (
                                                        <span className="text-xs text-blue-600 font-medium">(You)</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="table-cell text-sm text-gray-600">{u.email || '—'}</td>
                                        <td className="table-cell">
                                            <span className={`badge ${u.role === 'admin' ? 'badge-info' : 'badge-success'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="table-cell">
                                            {u.employee_name ? (
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{u.employee_name}</div>
                                                    <div className="text-xs text-gray-500">{u.employee_role}</div>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">No employee linked</span>
                                            )}
                                        </td>
                                        <td className="table-cell text-sm text-gray-600">{formatDate(u.created_at)}</td>
                                        <td className="table-cell">
                                            {canDelete ? (
                                                <button
                                                    onClick={() => handleDelete(u.id, u.username)}
                                                    disabled={deletingId === u.id}
                                                    className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {deletingId === u.id ? (
                                                        <>
                                                            <div className="spinner border-red-600 border-t-transparent w-4 h-4"></div>
                                                            Deleting...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                            Delete
                                                        </>
                                                    )}
                                                </button>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">
                                                    {isCurrentUser ? 'Current user' : 'Protected'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {filteredUsers.length === 0 && (
                        <div className="text-center py-12">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
                            <p className="mt-1 text-sm text-gray-500">Try a different search term.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Info Box */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-sm text-amber-800">
                        <p className="font-semibold mb-1">Notes:</p>
                        <ul className="list-disc list-inside space-y-1 text-xs">
                            <li>Deleting a user removes their login access immediately</li>
                            <li>The <strong>main admin</strong> account and <strong>your own</strong> account are protected</li>
                            <li>To delete an employee's login + all their data, use the <strong>Employees</strong> page instead</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Users;
