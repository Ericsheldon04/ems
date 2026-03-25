import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { Users, ClipboardCheck, CalendarClock, IndianRupee, Activity, PieChart as PieIcon, ArrowUpRight } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#ec4899'];

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/dashboard/stats');
            setStats(response.data.data);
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
                <p className="mt-4 text-gray-500 font-bold animate-pulse tracking-widest text-xs uppercase">Initialising Personnel Intelligence...</p>
            </div>
        );
    }

    const ems = stats?.ems;

    const statCards = [
        {
            title: 'Total Force',
            value: ems?.totalEmployees || 0,
            icon: <Users className="h-6 w-6" />,
            color: 'from-blue-600 to-indigo-700',
            subtitle: 'Active Personnel',
            path: '/employees'
        },
        {
            title: 'Today Present',
            value: ems?.attendance?.present || 0,
            icon: <ClipboardCheck className="h-6 w-6" />,
            color: 'from-emerald-600 to-teal-700',
            subtitle: 'Real-time Presence',
            path: '/attendance'
        },
        {
            title: 'Pending Leaves',
            value: ems?.pendingLeaves || 0,
            icon: <CalendarClock className="h-6 w-6" />,
            color: 'from-rose-500 to-red-600',
            subtitle: 'Awaiting Action',
            path: '/leaves'
        },
        {
            title: 'Monthly Payroll',
            value: `₹${(ems?.salary?.total || 0).toLocaleString()}`,
            icon: <IndianRupee className="h-6 w-6" />,
            color: 'from-amber-500 to-orange-600',
            subtitle: 'Current Liability',
            path: '/salary'
        }
    ];

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            {/* EMS Overview Header */}
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Personnel Dashboard</h1>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-1 italic font-medium">Enterprise Management System Overview</p>
                </div>
                <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">System Status</p>
                    <div className="flex items-center text-emerald-500 font-black text-sm mt-1">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-2"></div>
                        Operational
                    </div>
                </div>
            </div>

            {/* Top Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, i) => (
                    <div 
                        key={i} 
                        onClick={() => navigate(card.path)}
                        className="bg-white rounded-[2rem] p-6 shadow-xl shadow-gray-200/50 border border-gray-100 group transition-all duration-500 hover:-translate-y-2 cursor-pointer relative overflow-hidden"
                    >
                        <div className={`absolute top-0 right-0 p-4 opacity-5 transform translate-x-1/4 -translate-y-1/4 group-hover:scale-150 transition-transform duration-700 text-gray-900`}>
                            {card.icon}
                        </div>
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg transform group-hover:rotate-12 transition-transform`}>
                                {card.icon}
                            </div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{card.subtitle}</span>
                        </div>
                        <h3 className="text-gray-500 text-sm font-bold uppercase tracking-tight">{card.title}</h3>
                        <p className="text-3xl font-black text-gray-900 mt-1">{card.value}</p>
                    </div>
                ))}
            </div>

            {/* EMS Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Attendance Trends */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden relative">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <div className="flex items-center space-x-2">
                                <Activity className="h-5 w-5 text-indigo-500" />
                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Attendance Dynamics</h3>
                            </div>
                            <p className="text-gray-400 text-sm font-bold italic">7-Day Personnel Presence Audit</p>
                        </div>
                    </div>
                    
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={ems?.attendanceTrend || []}>
                                <defs>
                                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="date" 
                                    tick={{fontSize: 9, fontWeight: 900, fill: '#94a3b8'}} 
                                    axisLine={false} 
                                    tickLine={false}
                                    tickFormatter={(val) => val.split('-').slice(1).join('/')}
                                />
                                <YAxis tick={{fontSize: 9, fontWeight: 900, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)', padding: '12px'}}
                                    labelStyle={{fontWeight: 900, marginBottom: '4px', color: '#1e293b'}}
                                />
                                <Area type="monotone" dataKey="present" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorPresent)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Leave Distribution */}
                <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100 flex flex-col items-center">
                    <div className="w-full text-left mb-4">
                        <div className="flex items-center space-x-2">
                            <PieIcon className="h-5 w-5 text-rose-500" />
                            <h3 className="text-xl font-black text-gray-900 tracking-tight">Leave Balance</h3>
                        </div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Global Status Analysis</p>
                    </div>
                    
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={ems?.leaveDistribution || []}
                                    innerRadius={70}
                                    outerRadius={95}
                                    paddingAngle={8}
                                    dataKey="value"
                                    cornerRadius={10}
                                >
                                    {(ems?.leaveDistribution || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-6 space-y-3 w-full">
                        {(ems?.leaveDistribution || []).map((l, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 border border-gray-100">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></div>
                                    <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{l.name}</span>
                                </div>
                                <span className="text-xs font-black text-gray-900">{l.value} Case{l.value !== 1 && 's'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Launchpad Section */}
            <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-gray-200/50 border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-5">
                    <Activity className="h-64 w-64 text-gray-900" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] mb-2 leading-none">Operations Hub</h3>
                            <p className="text-2xl font-black text-gray-900 tracking-tight italic">Global Personnel Launchpad</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                        {[
                            { name: 'Personnel', path: '/employees', icon: <Users className="h-6 w-6" />, color: 'from-blue-50 to-indigo-50 text-indigo-600 border-indigo-100 hover:from-indigo-600 hover:to-blue-700' },
                            { name: 'Attendance', path: '/attendance', icon: <ClipboardCheck className="h-6 w-6" />, color: 'from-emerald-50 to-teal-50 text-emerald-600 border-emerald-100 hover:from-emerald-600 hover:to-teal-700' },
                            { name: 'Finances', path: '/salary', icon: <IndianRupee className="h-6 w-6" />, color: 'from-amber-50 to-orange-50 text-amber-600 border-amber-100 hover:from-amber-600 hover:to-orange-700' },
                            { name: 'Logistics', path: '/work-logs', icon: <Activity className="h-6 w-6" />, color: 'from-sky-50 to-blue-50 text-sky-600 border-sky-100 hover:from-sky-600 hover:to-blue-700' },
                            { name: 'Leaves', path: '/leaves', icon: <CalendarClock className="h-6 w-6" />, color: 'from-rose-50 to-pink-50 text-rose-600 border-rose-100 hover:from-rose-600 hover:to-pink-700' },
                        ].map((btn, i) => (
                            <button
                                key={i}
                                onClick={() => navigate(btn.path)}
                                className={`flex flex-col items-center justify-center p-8 rounded-[2.5rem] bg-gradient-to-br border-2 transition-all duration-500 group ${btn.color} hover:text-white shadow-sm hover:shadow-2xl hover:-translate-y-2`}
                            >
                                <div className="mb-4 transform group-hover:scale-125 transition-transform duration-500">
                                    {btn.icon}
                                </div>
                                <div className="flex items-center space-x-1">
                                    <span className="text-[10px] font-black uppercase tracking-widest">{btn.name}</span>
                                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
