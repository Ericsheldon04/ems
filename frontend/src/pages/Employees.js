import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import EmployeeModal from '../components/EmployeeModal';

const Employees = () => {
    const { isAdmin } = useAuth();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const fetchEmployees = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get(`/employees?page=${page}&limit=10&search=${search}`);
            setEmployees(response.data.data);
            setPagination(response.data.pagination);
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    const handleDelete = async (id) => {
        if (!window.confirm('⚠️ Are you sure you want to delete this employee?\n\nThis will permanently delete:\n• Employee record\n• Their login account (User ID & password)\n• All related attendance, salary, leave and work log data\n\nThis action cannot be undone!')) return;

        try {
            await api.delete(`/employees/${id}`);
            fetchEmployees();
        } catch (error) {
            console.error('Error deleting employee:', error);
            alert('Failed to delete employee');
        }
    };

    const handleEdit = (employee) => {
        setSelectedEmployee(employee);
        setShowModal(true);
    };

    const handleAdd = () => {
        setSelectedEmployee(null);
        setShowModal(true);
    };

    const handleModalClose = (refresh) => {
        setShowModal(false);
        setSelectedEmployee(null);
        if (refresh) {
            fetchEmployees();
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Employees</h1>
                        <p className="text-gray-600 mt-2">Manage your team members</p>
                    </div>
                    {isAdmin() && (
                        <button onClick={handleAdd} className="btn-primary">
                            <svg className="h-5 w-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Employee
                        </button>
                    )}
                </div>
            </div>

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
                        placeholder="Search employees by name, email, or role..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="spinner"></div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead className="table-header">
                            <tr>
                                <th className="table-header-cell">Employee</th>
                                <th className="table-header-cell">Contact</th>
                                <th className="table-header-cell">Role</th>
                                {isAdmin() && <th className="table-header-cell">Salary</th>}
                                <th className="table-header-cell">Joining Date</th>
                                <th className="table-header-cell">Status</th>
                                {isAdmin() && <th className="table-header-cell">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="table-body">
                            {employees.map((employee) => (
                                <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="table-cell">
                                        <div className="flex items-center">
                                            <img
                                                className="h-10 w-10 rounded-full object-cover"
                                                src={employee.photo_url || 'https://via.placeholder.com/150'}
                                                alt={employee.name}
                                            />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                                                <div className="text-sm text-gray-500">{employee.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-cell">
                                        <div className="text-sm text-gray-900">{employee.phone || 'N/A'}</div>
                                    </td>
                                    <td className="table-cell">
                                        <span className="badge badge-info">{employee.role}</span>
                                    </td>
                                    {isAdmin() && (
                                        <td className="table-cell">
                                            <div className="text-sm font-medium text-gray-900">
                                                ₹{parseFloat(employee.salary).toLocaleString()}
                                            </div>
                                        </td>
                                    )}
                                    <td className="table-cell">
                                        <div className="text-sm text-gray-900">
                                            {new Date(employee.joining_date).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="table-cell">
                                        <span className={`badge ${employee.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                                            {employee.status}
                                        </span>
                                    </td>
                                    {isAdmin() && (
                                        <td className="table-cell">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleEdit(employee)}
                                                    className="text-primary-600 hover:text-primary-900"
                                                >
                                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(employee.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {employees.length === 0 && (
                        <div className="text-center py-12">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No employees found</h3>
                            <p className="mt-1 text-sm text-gray-500">Get started by adding a new employee.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <div className="bg-white rounded-xl shadow-md p-4">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            Showing <span className="font-medium">{((page - 1) * pagination.limit) + 1}</span> to{' '}
                            <span className="font-medium">{Math.min(page * pagination.limit, pagination.total)}</span> of{' '}
                            <span className="font-medium">{pagination.total}</span> results
                        </div>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setPage(page - 1)}
                                disabled={page === 1}
                                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setPage(page + 1)}
                                disabled={page === pagination.totalPages}
                                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <EmployeeModal
                    employee={selectedEmployee}
                    onClose={handleModalClose}
                />
            )}
        </div>
    );
};

export default Employees;
