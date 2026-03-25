import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const ProductModal = ({ product, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        quantity: 0,
        price: 0,
        category: '',
        supplier: '',
        image: '',
        reason: '' // For tracking stock changes when editing
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || '',
                quantity: product.quantity || 0,
                price: product.price || 0,
                category: product.category || '',
                supplier: product.supplier || '',
                image: product.image || '',
                reason: ''
            });
        }
    }, [product]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'quantity' || name === 'price' ? parseFloat(value) || 0 : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (product) {
                await api.put(`/products/${product.id}`, formData);
            } else {
                await api.post('/products', formData);
            }
            onClose(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                    <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                </div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                    <div className="bg-white px-6 py-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-gray-900">
                                {product ? 'Edit Product' : 'Add New Product'}
                            </h3>
                            <button onClick={() => onClose(false)} className="text-gray-400 hover:text-gray-500 transition-colors">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-100 animate-shake">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            className="input-field"
                                            placeholder="e.g. Laptop, MousePad"
                                            value={formData.name}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
                                            <input
                                                type="number"
                                                name="quantity"
                                                required
                                                min="0"
                                                className="input-field"
                                                value={formData.quantity}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹)</label>
                                            <input
                                                type="number"
                                                name="price"
                                                required
                                                min="0"
                                                step="0.01"
                                                className="input-field"
                                                value={formData.price}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full md:w-32 h-32 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {formData.image ? (
                                        <img src={formData.image} alt="Preview" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="text-center p-2">
                                            <svg className="h-8 w-8 text-gray-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">No Preview</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Product Image URL</label>
                                <input
                                    type="url"
                                    name="image"
                                    className="input-field"
                                    placeholder="https://example.com/product.jpg"
                                    value={formData.image}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                                    <input
                                        type="text"
                                        name="category"
                                        required
                                        className="input-field"
                                        placeholder="e.g. IT, Office"
                                        value={formData.category}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Supplier</label>
                                    <input
                                        type="text"
                                        name="supplier"
                                        className="input-field"
                                        placeholder="e.g. Dell, local vendor"
                                        value={formData.supplier}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {product && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Reason for Update (Optional)</label>
                                    <textarea
                                        name="reason"
                                        className="input-field"
                                        rows="2"
                                        placeholder="e.g. Stock replenishment, Damage, Sales"
                                        value={formData.reason}
                                        onChange={handleChange}
                                    ></textarea>
                                </div>
                            )}

                            <div className="mt-8 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => onClose(false)}
                                    className="btn-secondary px-6"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary px-8 relative overflow-hidden group"
                                >
                                    {loading ? (
                                        <div className="flex items-center">
                                            <div className="spinner-small mr-2"></div>
                                            Processing...
                                        </div>
                                    ) : (
                                        <span>{product ? 'Update Product' : 'Add Product'}</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;
