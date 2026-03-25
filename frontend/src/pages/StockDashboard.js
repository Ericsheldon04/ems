import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Package, AlertTriangle, AlertCircle, TrendingUp, DollarSign, ArrowLeft } from 'lucide-react';
import api from '../utils/api';

const StockDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/dashboard/stats');
            setStats(response.data.data.stock);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-gray-50/50">
                <div className="spinner-large"></div>
                <p className="mt-4 text-gray-500 font-bold animate-pulse tracking-widest text-xs uppercase">Analysing Inventory Data...</p>
            </div>
        );
    }

    const statCards = [
        {
            title: 'Total Products',
            value: stats?.totalProducts || 0,
            icon: <Package className="h-6 w-6" />,
            color: 'from-blue-600 to-indigo-700',
            subtitle: 'SKU Diversity'
        },
        {
            title: 'Total Value',
            value: `₹${(stats?.totalValue || 0).toLocaleString()}`,
            icon: <DollarSign className="h-6 w-6" />,
            color: 'from-emerald-600 to-teal-700',
            subtitle: 'Balance Sheet'
        },
        {
            title: 'Low Stock',
            value: stats?.lowStock || 0,
            icon: <AlertTriangle className="h-6 w-6" />,
            color: 'from-amber-500 to-orange-600',
            subtitle: 'Reorder Signal'
        },
        {
            title: 'Zero Stock',
            value: stats?.criticalStock || 0,
            icon: <AlertCircle className="h-6 w-6" />,
            color: 'from-red-600 to-rose-800',
            subtitle: 'Immediate Action'
        }
    ];

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Stock Analytics</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-1 italic font-medium">Smart Inventory Intelligence</p>
                </div>
                <button 
                    onClick={() => navigate('/stock')}
                    className="flex items-center space-x-2 px-6 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm font-black text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>INVENTORY TABLE</span>
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, i) => (
                    <div key={i} className="bg-white rounded-[2rem] p-6 shadow-xl shadow-gray-200/50 border border-gray-100 group transition-all duration-500 hover:-translate-y-2">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg transform group-hover:rotate-12 transition-transform`}>
                                {card.icon}
                            </div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{card.subtitle}</span>
                        </div>
                        <h3 className="text-gray-500 text-sm font-bold uppercase tracking-tight">{card.title}</h3>
                        <p className="text-3xl font-black text-gray-900 mt-1">{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100 relative">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <div className="flex items-center space-x-2">
                                <TrendingUp className="h-5 w-5 text-emerald-500" />
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Stock Movement</h3>
                            </div>
                            <p className="text-gray-400 text-sm font-bold italic font-medium">Last 7 Days (Incoming vs Outgoing)</p>
                        </div>
                        <div className="flex space-x-3">
                            <div className="flex items-center space-x-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div><span className="text-[10px] font-black uppercase text-gray-400">IN</span></div>
                            <div className="flex items-center space-x-1.5"><div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div><span className="text-[10px] font-black uppercase text-gray-400">OUT</span></div>
                        </div>
                    </div>
                    
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.trends || []}>
                                <defs>
                                    <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                                    <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/><stop offset="95%" stopColor="#f97316" stopOpacity={0}/></linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="date" tick={{fontSize: 9, fontWeight: 900, fill: '#94a3b8'}} axisLine={false} tickLine={false} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                                <YAxis tick={{fontSize: 9, fontWeight: 900, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'}} />
                                <Area type="monotone" dataKey="in" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorIn)" />
                                <Area type="monotone" dataKey="out" stroke="#f97316" strokeWidth={4} fillOpacity={1} fill="url(#colorOut)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight mb-1">Catalog Spread</h3>
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-6 leading-none">Category Distribution</p>
                    
                    <div className="h-[250px] w-full flex-grow">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={stats?.categoryDistribution || []} 
                                    innerRadius={70} 
                                    outerRadius={100} 
                                    paddingAngle={5} 
                                    dataKey="value"
                                    cornerRadius={10}
                                >
                                    {(stats?.categoryDistribution || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-8 space-y-2">
                        {(stats?.categoryDistribution || []).map((c, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                                    <span className="text-[10px] font-black text-gray-600 uppercase tracking-tighter truncate leading-none">{c.name}</span>
                                </div>
                                <span className="text-xs font-black text-gray-900">{c.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Critical Lists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`p-8 rounded-[2.5rem] border-2 ${stats?.criticalStock > 0 ? 'bg-red-50/30 border-red-100' : 'bg-gray-50/50 border-gray-100'}`}>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="p-2 bg-red-600 text-white rounded-xl shadow-lg shadow-red-200">
                            <AlertCircle className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-black text-gray-900 tracking-tight">Zero Stock Alert</h3>
                    </div>
                    {stats?.criticalStock > 0 ? (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-5 bg-white rounded-3xl shadow-sm border border-red-100">
                                <p className="text-sm font-black text-red-600 uppercase tracking-widest">Out of Stock SKU's</p>
                                <span className="text-2xl font-black text-gray-900">{stats.criticalStock}</span>
                            </div>
                            <p className="text-[10px] font-black text-red-400 uppercase tracking-widest italic font-medium px-2">* Procure immediately to avoid operations halt.</p>
                        </div>
                    ) : (
                        <div className="py-8 text-center text-gray-400 italic">
                            <p className="text-xs font-black uppercase tracking-widest">No stock outages detected.</p>
                        </div>
                    )}
                </div>

                <div className={`p-8 rounded-[2.5rem] border-2 ${stats?.lowStock > 0 ? 'bg-amber-50/30 border-amber-100' : 'bg-gray-50/50 border-gray-100'}`}>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="p-2 bg-amber-500 text-white rounded-xl shadow-lg shadow-amber-200">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-black text-gray-900 tracking-tight">Restock Signal</h3>
                    </div>
                    {stats?.lowStock > 0 ? (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-5 bg-white rounded-3xl shadow-sm border border-amber-100">
                                <p className="text-sm font-black text-amber-600 uppercase tracking-widest">Low Inventory Count</p>
                                <span className="text-2xl font-black text-gray-900">{stats.lowStock}</span>
                            </div>
                            <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest italic font-medium px-2">* Reorder recommended for these items.</p>
                        </div>
                    ) : (
                        <div className="py-8 text-center text-gray-400 italic">
                            <p className="text-xs font-black uppercase tracking-widest">All levels within safety margins.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StockDashboard;
