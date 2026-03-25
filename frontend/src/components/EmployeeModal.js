import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const EmployeeModal = ({ employee, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        photo_url: '',
        role: '',
        salary: '',
        joining_date: '',
        status: 'active',
        // Login credentials (only for new employees)
        username: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e) => {
        const input = e.target;
        const file = input.files[0];
        if (!file) return;

        // Check file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('File size too large. Maximum 5MB allow.');
            return;
        }

        const uploadData = new FormData();
        uploadData.append('file', file);

        setUploading(true);
        setError('');

        try {
            const response = await api.post('/upload', uploadData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                setFormData(prev => ({
                    ...prev,
                    photo_url: response.data.fileUrl
                }));
            } else {
                setError(response.data.message || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload failed:', error);
            setError(error.response?.data?.message || 'Error uploading file');
        } finally {
            setUploading(false);
            // Clear the input value so the same file can be selected again if needed
            input.value = null;
        }
    };

    useEffect(() => {
        if (employee) {
            setFormData({
                name: employee.name || '',
                email: employee.email || '',
                phone: employee.phone || '',
                photo_url: employee.photo_url || '',
                role: employee.role || '',
                salary: employee.salary || '',
                joining_date: employee.joining_date?.split('T')[0] || '',
                status: employee.status || 'active',
                username: '',
                password: ''
            });
        }
    }, [employee]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (employee) {
                // Update employee only (no user account changes)
                const { username, password, ...employeeData } = formData;
                await api.put(`/employees/${employee.id}`, employeeData);
            } else {
                // Create employee AND user account
                if (!formData.username || !formData.password) {
                    setError('Username and password are required for new employees');
                    setLoading(false);
                    return;
                }

                if (formData.password.length < 6) {
                    setError('Password must be at least 6 characters');
                    setLoading(false);
                    return;
                }

                // Create employee AND user account in one transaction
                await api.post('/employees/with-account', {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    photo_url: formData.photo_url,
                    role: formData.role,
                    salary: formData.salary,
                    joining_date: formData.joining_date,
                    status: formData.status,
                    username: formData.username,
                    password: formData.password
                });
            }
            onClose(true); // Close and refresh
        } catch (error) {
            setError(error.response?.data?.message || 'Operation failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white">
                            {employee ? 'Edit Employee' : 'Add New Employee'}
                        </h2>
                        <button
                            onClick={() => onClose(false)}
                            className="text-white hover:text-gray-200 transition-colors"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    {/* Employee Information */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="name" className="label">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    required
                                    className="input-field"
                                    value={formData.name}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="label">
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    required
                                    className="input-field"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label htmlFor="phone" className="label">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    className="input-field"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label htmlFor="role" className="label">
                                    Role *
                                </label>
                                <input
                                    type="text"
                                    id="role"
                                    name="role"
                                    required
                                    className="input-field"
                                    value={formData.role}
                                    onChange={handleChange}
                                    placeholder="e.g., Software Engineer"
                                />
                            </div>

                            <div>
                                <label htmlFor="salary" className="label">
                                    Salary *
                                </label>
                                <input
                                    type="number"
                                    id="salary"
                                    name="salary"
                                    required
                                    min="0"
                                    step="0.01"
                                    className="input-field"
                                    value={formData.salary}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label htmlFor="joining_date" className="label">
                                    Joining Date *
                                </label>
                                <input
                                    type="date"
                                    id="joining_date"
                                    name="joining_date"
                                    required
                                    className="input-field"
                                    value={formData.joining_date}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="label">
                                    Photo
                                </label>
                                <div className="flex items-center space-x-6">
                                    <div className="shrink-0">
                                        {formData.photo_url ? (
                                            <img
                                                className="h-16 w-16 object-cover rounded-full border border-gray-200"
                                                src={formData.photo_url}
                                                alt="Current profile"
                                            />
                                        ) : (
                                            <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200">
                                                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <label className="block w-full">
                                            <span className="sr-only">Choose profile photo</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                disabled={uploading}
                                                className="block w-full text-sm text-gray-500
                                                    file:mr-4 file:py-2 file:px-4
                                                    file:rounded-full file:border-0
                                                    file:text-sm file:font-semibold
                                                    file:bg-primary-50 file:text-primary-700
                                                    hover:file:bg-primary-100
                                                    disabled:opacity-50 disabled:cursor-not-allowed"
                                            />
                                        </label>
                                        {uploading && (
                                            <p className="mt-2 text-sm text-blue-600 flex items-center">
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Uploading...
                                            </p>
                                        )}
                                        <p className="mt-1 text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                                    </div>
                                </div>
                            </div>

                            {employee && (
                                <div>
                                    <label htmlFor="status" className="label">
                                        Status
                                    </label>
                                    <select
                                        id="status"
                                        name="status"
                                        className="input-field"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Login Credentials (Only for new employees) */}
                    {!employee && (
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Login Credentials</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Create login credentials for this employee to access the system
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="username" className="label">
                                        Username * <span className="text-xs text-gray-500">(for login)</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        required
                                        className="input-field"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="e.g., john.doe"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="password" className="label">
                                        Password * <span className="text-xs text-gray-500">(min 6 characters)</span>
                                    </label>
                                    <input
                                        type="password"
                                        id="password"
                                        name="password"
                                        required
                                        minLength="6"
                                        className="input-field"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800">
                                    <strong>Note:</strong> Share these credentials with the employee. They will use this username and password to login to the system.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end space-x-4 pt-4 border-t">
                        <button
                            type="button"
                            onClick={() => onClose(false)}
                            className="btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="flex items-center">
                                    <div className="spinner border-white border-t-transparent w-5 h-5 mr-2"></div>
                                    Saving...
                                </div>
                            ) : (
                                employee ? 'Update Employee' : 'Create Employee & Account'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmployeeModal;
