import React, { useState, useEffect } from 'react';
import { User, Package, Hash, MessageSquare, ShieldCheck, X, ChevronDown, Sparkles } from 'lucide-react';
import api from '../utils/api';

const AssetModal = ({ onClose }) => {
    const [employees, setEmployees] = useState([]);
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({
        employee_id: '',
        product_id: '',
        assigned_quantity: 1,
        condition: 'NEW',
        notes: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [empRes, prodRes] = await Promise.all([
                api.get('/employees'),
                api.get('/products')
            ]);
            setEmployees(empRes.data.data || []);
            setProducts((prodRes.data.data || []).filter(p => p.quantity > 0));
        } catch (err) {
            console.error('Error fetching modal data:', err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'assigned_quantity' ? parseInt(value) || 1 : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/assets/assign', formData);
            onClose(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden">
            {/* Backdrop with a blur for premium feel */}
            <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md transition-opacity" onClick={() => onClose(false)}></div>
            
            <div className="flex items-center justify-center min-h-screen px-4 py-12 pointer-events-none">
                <div className="bg-white rounded-[2.5rem] shadow-2xl relative w-full max-w-2xl transform transition-all animate-bounce-in border border-gray-100 pointer-events-auto">
                    
                    {/* Header: High Contrast & Premium */}
                    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black p-10 text-white relative overflow-hidden rounded-t-[2.5rem]">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse"></div>
                        <div className="relative z-10 flex justify-between items-start">
                            <div className="flex items-center space-x-5">
                                <div className="p-4 bg-white/10 rounded-3xl backdrop-blur-xl border border-white/20 shadow-inner">
                                    <Sparkles className="h-7 w-7 text-emerald-400" />
                                </div>
                                <div className="space-y-1.5">
                                    <h3 className="text-3xl font-black tracking-tight leading-none uppercase">Assign Smart Asset</h3>
                                    <p className="text-gray-400 text-[11px] font-black uppercase tracking-[0.3em] italic opacity-80">Deployment Protocol Active</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => onClose(false)} 
                                className="bg-white/10 p-2.5 rounded-2xl border border-white/10 hover:bg-white/20 transition-all transform hover:rotate-90 hover:scale-110 active:scale-95 shadow-lg"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                    </div>

                    <div className="p-10">
                        {error && (
                            <div className="mb-8 p-5 bg-rose-50 border-2 border-rose-100 text-rose-700 rounded-3xl flex items-center space-x-4 text-sm font-black animate-shake shadow-sm">
                                <ShieldCheck className="h-6 w-6 text-rose-500 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Row 1: Primary Selection */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3.5">
                                    <div className="flex items-center space-x-2.5 px-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Personnel Target</label>
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-500 group-focus-within:text-black transition-colors">
                                            <User className="h-5 w-5" />
                                        </div>
                                        <select
                                            name="employee_id"
                                            required
                                            className="w-full bg-gray-50/50 border-2 border-transparent focus:border-black focus:bg-white rounded-[1.5rem] py-5 pl-14 pr-8 text-sm font-bold appearance-none transition-all outline-none shadow-sm hover:bg-gray-100/50"
                                            value={formData.employee_id}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Employee...</option>
                                            {employees.map(e => <option key={e.id || e._id} value={e.id || e._id}>{e.name} ({e.email})</option>)}
                                        </select>
                                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none group-focus-within:text-black transition-colors" />
                                    </div>
                                </div>

                                <div className="space-y-3.5">
                                    <div className="flex items-center space-x-2.5 px-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Inventory SKU</label>
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-500 group-focus-within:text-black transition-colors">
                                            <Package className="h-5 w-5" />
                                        </div>
                                        <select
                                            name="product_id"
                                            required
                                            className="w-full bg-gray-50/50 border-2 border-transparent focus:border-black focus:bg-white rounded-[1.5rem] py-5 pl-14 pr-8 text-sm font-bold appearance-none transition-all outline-none shadow-sm hover:bg-gray-100/50"
                                            value={formData.product_id}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Product...</option>
                                            {products.map(p => <option key={p.id || p._id} value={p.id || p._id}>{p.name} (Available: {p.quantity})</option>)}
                                        </select>
                                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none group-focus-within:text-black transition-colors" />
                                    </div>
                                </div>
                            </div>

                            {/* Row 2: Deployment Specs */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3.5">
                                    <div className="flex items-center space-x-2.5 px-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Deployment Count</label>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-amber-500">
                                            <Hash className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="number"
                                            name="assigned_quantity"
                                            required
                                            min="1"
                                            className="w-full bg-gray-50/50 border-2 border-transparent focus:border-black focus:bg-white rounded-[1.5rem] py-5 pl-14 pr-8 text-sm font-black transition-all outline-none shadow-sm hover:bg-gray-100/50"
                                            value={formData.assigned_quantity}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3.5">
                                    <div className="flex items-center space-x-2.5 px-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Equipment Health</label>
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-500 group-focus-within:text-black transition-colors">
                                            <ShieldCheck className="h-5 w-5" />
                                        </div>
                                        <select
                                            name="condition"
                                            className="w-full bg-gray-50/50 border-2 border-transparent focus:border-black focus:bg-white rounded-[1.5rem] py-5 pl-14 pr-8 text-sm font-bold appearance-none transition-all outline-none shadow-sm hover:bg-gray-100/50"
                                            value={formData.condition}
                                            onChange={handleChange}
                                        >
                                            <option value="NEW">BRAND NEW (SEALED)</option>
                                            <option value="EXCELLENT">EXCELLENT (LIKE NEW)</option>
                                            <option value="GOOD">GOOD (FUNCTIONAL)</option>
                                            <option value="FAIR">FAIR (WEAR DETECTED)</option>
                                            <option value="DAMAGED">CRITICAL (REPAIR NEEDED)</option>
                                        </select>
                                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none group-focus-within:text-black transition-colors" />
                                    </div>
                                </div>
                            </div>

                            {/* Narrative Field */}
                            <div className="space-y-3.5">
                                <div className="flex items-center space-x-2.5 px-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Deployment Narrative</label>
                                </div>
                                <div className="relative group">
                                    <div className="absolute left-5 top-6 text-gray-400 group-focus-within:text-black transition-colors">
                                        <MessageSquare className="h-5 w-5" />
                                    </div>
                                    <textarea
                                        name="notes"
                                        className="w-full bg-gray-50/50 border-2 border-transparent focus:border-black focus:bg-white rounded-[2rem] py-5 pl-14 pr-8 text-sm font-medium transition-all outline-none h-36 resize-none shadow-sm hover:bg-gray-100/50 placeholder:italic"
                                        placeholder="Add serial numbers, accessories, or specific deployment configuration notes..."
                                        value={formData.notes}
                                        onChange={handleChange}
                                    ></textarea>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-10 space-x-6">
                                <button 
                                    type="button" 
                                    onClick={() => onClose(false)} 
                                    className="px-8 py-5 rounded-2xl text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] hover:bg-gray-50 hover:text-rose-600 transition-all active:scale-95"
                                >
                                    Abort Process
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-black text-white px-10 py-5 rounded-[2rem] text-xs font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-600 hover:shadow-emerald-200/50 disabled:bg-gray-200 disabled:text-gray-400 transform hover:-translate-y-1 active:translate-y-0 transition-all duration-300 flex items-center justify-center space-x-3 group"
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner-small border-white/30 border-t-white"></div>
                                            <span>INITIALIZING...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                                            <span>Commit Deployment</span>
                                        </>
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

export default AssetModal;
