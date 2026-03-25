import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Package, User, Clock, CheckCircle, RotateCcw, Search, Plus, ListFilter, ShieldCheck, FileText, ChevronRight, MessageSquare } from 'lucide-react';
import api from '../utils/api';
import AssetModal from '../components/AssetModal';

const Assets = () => {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'

    const fetchAssignments = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/assets');
            setAssignments(response.data.data || []);
        } catch (error) {
            console.error('Error fetching assets:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAssignments();
    }, [fetchAssignments]);

    const handleReturn = async (id) => {
        if (!window.confirm('Mark this asset as returned? It will be added back to inventory.')) return;
        try {
            await api.put(`/assets/return/${id}`, {});
            fetchAssignments();
        } catch (error) {
            console.error('Error returning asset:', error);
            alert('Return failed');
        }
    };

    const filteredAssignments = useMemo(() => {
        return assignments.filter(a => {
            const matchesSearch = 
                a.employee_id?.name?.toLowerCase().includes(search.toLowerCase()) ||
                a.product_id?.name?.toLowerCase().includes(search.toLowerCase()) ||
                a.notes?.toLowerCase().includes(search.toLowerCase());
            
            if (activeTab === 'active') return matchesSearch && a.status === 'ASSIGNED';
            return matchesSearch && a.status === 'RETURNED';
        });
    }, [assignments, search, activeTab]);

    const stats = useMemo(() => ({
        active: assignments.filter(a => a.status === 'ASSIGNED').length,
        total: assignments.length,
        returned: assignments.filter(a => a.status === 'RETURNED').length
    }), [assignments]);

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            {/* High-End Header Card */}
            <div className="bg-white rounded-[3rem] p-10 mt-6 shadow-2xl shadow-gray-200/40 border border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                <div className="relative z-10 space-y-2">
                    <div className="flex items-center space-x-3">
                        <div className="h-2 w-10 bg-black rounded-full"></div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em]">Resource Management</span>
                    </div>
                    <h1 className="text-5xl font-black text-gray-900 tracking-tighter">Smart Asset Tracking</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-[11px] italic opacity-70">Deploy · Monitor · Recover Global Inventory</p>
                </div>
                
                <div className="flex flex-wrap gap-6 relative z-10">
                    <div className="bg-gray-50/80 backdrop-blur px-8 py-4 rounded-[2rem] border border-gray-100 flex flex-col items-center">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Live Deployments</span>
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-2xl font-black text-black">{stats.active}</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowModal(true)}
                        className="bg-black text-white px-10 py-5 rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl hover:bg-emerald-600 hover:shadow-emerald-200/50 transform hover:-translate-y-1 transition-all flex items-center space-x-4 border-2 border-transparent"
                    >
                        <Plus className="h-5 w-5" strokeWidth={3} />
                        <span>Initiate Deployment</span>
                    </button>
                </div>
            </div>

            {/* Tactical Navigation & Search */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8">
                <div className="bg-gray-100/40 backdrop-blur-sm p-2 rounded-[2.5rem] inline-flex shadow-inner border border-gray-100 space-x-1">
                    <button 
                        onClick={() => setActiveTab('active')}
                        className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500 flex items-center space-x-2 ${activeTab === 'active' ? 'bg-white text-black shadow-xl ring-1 ring-gray-200' : 'text-gray-400 hover:text-gray-900'}`}
                    >
                        <ShieldCheck className={`h-4 w-4 ${activeTab === 'active' ? 'text-emerald-500' : 'opacity-0'}`} />
                        <span>Active Assets</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')}
                        className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500 flex items-center space-x-2 ${activeTab === 'history' ? 'bg-white text-black shadow-xl ring-1 ring-gray-200' : 'text-gray-400 hover:text-gray-900'}`}
                    >
                        <FileText className={`h-4 w-4 ${activeTab === 'history' ? 'text-blue-500' : 'opacity-0'}`} />
                        <span>Audit Trail</span>
                    </button>
                </div>

                <div className="relative w-full xl:max-w-lg group">
                    <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400 group-focus-within:text-black transition-colors" />
                    </div>
                    <input
                        type="text"
                        className="w-full bg-white border-2 border-transparent focus:border-black/10 rounded-[2rem] py-5 pl-14 pr-8 text-sm font-bold shadow-2xl shadow-gray-200/50 transition-all outline-none placeholder:text-gray-300"
                        placeholder="Search by Target, Equipment, or Narrative..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Mission Log (Table) */}
            {loading ? (
                <div className="bg-white rounded-[3.5rem] p-40 flex flex-col items-center justify-center shadow-2xl border border-gray-100">
                    <div className="spinner-large border-t-emerald-500"></div>
                    <p className="mt-8 text-gray-400 font-black tracking-[0.4em] animate-pulse text-[10px] uppercase">Decrypting Assets...</p>
                </div>
            ) : (
                <div className="bg-white rounded-[3.5rem] shadow-2xl shadow-gray-200/30 border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/30 border-b border-gray-100 uppercase tracking-widest text-[9px] font-black text-gray-400">
                                    <th className="px-10 py-8">Personnel Profile</th>
                                    <th className="px-10 py-8 text-center">Equipment Status</th>
                                    <th className="px-10 py-8 text-center">Unit Count</th>
                                    <th className="px-10 py-8">Deployment Narrative</th>
                                    <th className="px-10 py-8">Timeline</th>
                                    {activeTab === 'active' && <th className="px-10 py-8 text-center">Action</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50/50">
                                {filteredAssignments.map((a) => (
                                    <tr key={a.id} className="hover:bg-primary-50/[0.02] transition-colors group">
                                        {/* Target Info */}
                                        <td className="px-10 py-8">
                                            <div className="flex items-center space-x-5">
                                                <div className="h-14 w-14 rounded-[1.5rem] bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm transition-transform group-hover:scale-110">
                                                    <User className="h-7 w-7" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-base font-black text-gray-900 transition-colors capitalize tracking-tight">{a.employee_id?.name || 'Unknown Subject'}</p>
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-tighter px-2 py-0.5 bg-emerald-50 rounded-md">
                                                            {a.employee_id?.department || 'Internal'}
                                                        </span>
                                                        <span className="text-[10px] font-medium text-gray-400">{a.employee_id?.email || 'N/A'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Equipment Info */}
                                        <td className="px-10 py-8">
                                            <div className="flex items-center justify-center">
                                                <div className="space-y-3 text-center">
                                                    <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm overflow-hidden mb-2 group-hover:rotate-6 transition-transform">
                                                        {a.product_id?.image ? (
                                                            <img src={a.product_id.image} className="h-full w-full object-cover" alt="" />
                                                        ) : (
                                                            <Package className="h-6 w-6" />
                                                        )}
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-black text-gray-900 group-hover:text-primary-600 transition-colors uppercase tracking-tight">{a.product_id?.name || 'Terminated SKU'}</p>
                                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm inline-block ${
                                                            a.condition === 'NEW' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                                            a.condition === 'EXCELLENT' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                                            a.condition === 'GOOD' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                                            'bg-rose-100 text-rose-700 border-rose-200'
                                                        }`}>
                                                            {a.condition}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Quantity */}
                                        <td className="px-10 py-8 text-center">
                                            <div className="inline-flex flex-col items-center">
                                                <span className="text-[9px] font-black text-gray-300 uppercase tracking-[0.2em] mb-1">Quantity</span>
                                                <span className="text-xl font-black text-gray-900">
                                                    ×{a.assigned_quantity}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Narrative */}
                                        <td className="px-10 py-8 max-w-xs">
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <MessageSquare className="h-3 w-3 text-gray-400" />
                                                    <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Protocol Notes</span>
                                                </div>
                                                <p className="text-xs font-medium text-gray-500 line-clamp-2 italic leading-relaxed">
                                                    "{a.notes || 'Default deployment protocol initialized with no additional narrative provided.'}"
                                                </p>
                                            </div>
                                        </td>

                                        {/* Timeline */}
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col space-y-4">
                                                <div>
                                                    <div className="flex items-center space-x-2 mb-1.5">
                                                        <Clock className="h-3 w-3 text-emerald-500" />
                                                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-tighter italic">DEPLOYED</span>
                                                    </div>
                                                    <p className="text-xs font-black text-gray-900 tracking-tight">
                                                        {new Date(a.assigned_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </p>
                                                </div>
                                                {a.status === 'RETURNED' && (
                                                    <div className="pt-2 border-t border-gray-50">
                                                        <div className="flex items-center space-x-2 mb-1.5">
                                                            <RotateCcw className="h-3 w-3 text-rose-500" />
                                                            <span className="text-[9px] font-black text-rose-500 uppercase tracking-tighter italic">RECOVERED</span>
                                                        </div>
                                                        <p className="text-xs font-black text-gray-900 tracking-tight">
                                                            {new Date(a.returned_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </td>

                                        {/* Actions */}
                                        {activeTab === 'active' && (
                                            <td className="px-10 py-8 text-center">
                                                <button 
                                                    onClick={() => handleReturn(a.id)}
                                                    className="p-4 bg-white text-rose-500 rounded-3xl border border-rose-100 shadow-xl shadow-rose-100/50 hover:bg-rose-600 hover:text-white transition-all transform hover:scale-110 active:scale-95 group/btn flex items-center justify-center mx-auto"
                                                    title="Initiate Recovery Protocol"
                                                >
                                                    <RotateCcw className="h-6 w-6 group-hover/btn:rotate-180 transition-transform duration-500" />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredAssignments.length === 0 && (
                            <div className="py-48 text-center flex flex-col items-center justify-center bg-gray-50/20">
                                <div className="h-28 w-28 bg-white rounded-full flex items-center justify-center text-gray-200 shadow-xl mb-8 border border-gray-50">
                                    <ListFilter className="h-12 w-12 opacity-20" />
                                </div>
                                <h3 className="text-2xl font-black text-gray-900 tracking-tighter uppercase opacity-30 tracking-[0.5em] text-xs">Sector Neutral</h3>
                                <p className="text-gray-400 text-sm font-bold mt-3">No active {activeTab} trace detected in the current perimeter.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Smart Asset Deployment Modal */}
            {showModal && (
                <AssetModal onClose={(refresh) => {
                    setShowModal(false);
                    if (refresh) fetchAssignments();
                }} />
            )}
        </div>
    );
};

export default Assets;
