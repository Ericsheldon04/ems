import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */
const TODAY = new Date().toISOString().split('T')[0];

// SQLite stores CURRENT_TIMESTAMP in UTC without 'Z'.
// Appending 'Z' tells JavaScript it's UTC, so toLocaleTimeString() auto-converts to local time (IST etc.)
const parseUTCTime = (dtStr) => {
    if (!dtStr) return null;
    // If it already has timezone info, parse directly
    if (dtStr.includes('Z') || dtStr.includes('+')) return new Date(dtStr);
    // Otherwise append Z to mark it as UTC
    return new Date(dtStr.replace(' ', 'T') + 'Z');
};

const STATUS_STYLES = {
    present: { bg: 'bg-green-500', text: 'text-white', label: 'Present', dot: '#22c55e' },
    absent: { bg: 'bg-red-500', text: 'text-white', label: 'Absent', dot: '#ef4444' },
    'half-day': { bg: 'bg-yellow-400', text: 'text-white', label: 'Half Day', dot: '#eab308' },
    leave: { bg: 'bg-orange-400', text: 'text-white', label: 'Leave', dot: '#f97316' },
};

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

/* ─────────────────────────────────────────
   Calendar Component (Staff View)
───────────────────────────────────────── */
const AttendanceCalendar = ({ attendanceMap, year, month }) => {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const pad = (n) => String(n).padStart(2, '0');

    return (
        <div>
            {/* Day names header */}
            <div className="grid grid-cols-7 mb-1">
                {dayNames.map(d => (
                    <div key={d} className="text-center text-xs font-semibold text-gray-500 py-2">{d}</div>
                ))}
            </div>
            {/* Date cells */}
            <div className="grid grid-cols-7 gap-1">
                {cells.map((day, idx) => {
                    if (!day) return <div key={`empty-${idx}`} />;

                    const dateKey = `${year}-${pad(month + 1)}-${pad(day)}`;
                    const status = attendanceMap[dateKey];
                    const isToday = dateKey === TODAY;
                    const style = STATUS_STYLES[status];

                    return (
                        <div
                            key={dateKey}
                            title={status ? `${dateKey}: ${style.label}` : dateKey}
                            className={`
                                relative flex flex-col items-center justify-center
                                rounded-lg aspect-square text-sm font-medium
                                transition-transform hover:scale-105 cursor-default
                                ${style ? `${style.bg} ${style.text}` : 'bg-gray-100 text-gray-700'}
                                ${isToday && !style ? 'ring-2 ring-primary-500 ring-offset-1' : ''}
                                ${isToday && style ? 'ring-2 ring-white ring-offset-1 ring-offset-transparent' : ''}
                            `}
                        >
                            <span>{day}</span>
                            {isToday && (
                                <span className="absolute bottom-0.5 text-[8px] leading-none font-bold opacity-80">
                                    today
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────
   Main Page
───────────────────────────────────────── */
const Attendance = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    /* ── Staff state ── */
    const [punchStatus, setPunchStatus] = useState(null);
    const [attendanceHistory, setAttendanceHistory] = useState([]);
    const [calYear, setCalYear] = useState(new Date().getFullYear());
    const [calMonth, setCalMonth] = useState(new Date().getMonth());
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [clock, setClock] = useState(new Date());

    /* ── Admin state ── */
    const [employees, setEmployees] = useState([]);
    const [selectedEmp, setSelectedEmp] = useState(null);
    const [empAttendance, setEmpAttendance] = useState([]);
    const [empLeaves, setEmpLeaves] = useState([]);
    const [adminMonth, setAdminMonth] = useState(
        `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
    );
    const [adminLoading, setAdminLoading] = useState(false);
    const [todayList, setTodayList] = useState([]);

    const getEmployeeId = () => user?.employee_id;

    // Live clock
    useEffect(() => { const t = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(t); }, []);

    /* ════════════════ STAFF fetches ════════════════ */
    const fetchMyPunchStatus = useCallback(async () => {
        try {
            const res = await api.get('/attendance/my-status');
            setPunchStatus(res.data.data);
        } catch { setPunchStatus(null); }
    }, []);

    const fetchHistory = useCallback(async () => {
        try {
            const empId = getEmployeeId();
            if (!empId) return;
            const res = await api.get(`/attendance/employee/${empId}`);
            setAttendanceHistory(res.data.data || []);
        } catch { setAttendanceHistory([]); }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    /* ════════════════ ADMIN fetches ════════════════ */
    const fetchTodayList = useCallback(async () => {
        try {
            const res = await api.get('/attendance/today');
            setTodayList(res.data.data || []);
        } catch { setTodayList([]); }
    }, []);

    const fetchEmployees = useCallback(async () => {
        try {
            const res = await api.get('/employees?limit=100');
            setEmployees(res.data.data || []);
        } catch { setEmployees([]); }
    }, []);

    const fetchEmpDetails = useCallback(async (empId, month) => {
        setAdminLoading(true);
        try {
            const [attRes, lvRes] = await Promise.all([
                api.get(`/attendance/employee/${empId}?month=${month}`),
                api.get(`/leaves?employee_id=${empId}`)
            ]);
            setEmpAttendance(attRes.data.data || []);
            setEmpLeaves(lvRes.data.data || []);
        } catch { setEmpAttendance([]); setEmpLeaves([]); }
        setAdminLoading(false);
    }, []);

    /* ════════════════ Delete Attendance ════════════════ */
    const deleteAttendance = async (recordId, employeeName, date) => {
        if (!window.confirm(`Delete attendance record for "${employeeName}" on ${date}?\n\nThis cannot be undone!`)) return;
        try {
            await api.delete(`/attendance/${recordId}`);
            setMessage({ type: 'success', text: `✅ Attendance record deleted for ${employeeName}` });
            fetchTodayList();
            if (selectedEmp) fetchEmpDetails(selectedEmp.id, adminMonth);
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Error deleting attendance' });
        }
    };

    /* ════════════════ Effects ════════════════ */
    useEffect(() => {
        if (!isAdmin) { fetchMyPunchStatus(); fetchHistory(); }
        else { fetchTodayList(); fetchEmployees(); }
    }, [isAdmin, fetchMyPunchStatus, fetchHistory, fetchTodayList, fetchEmployees]);

    useEffect(() => {
        if (selectedEmp) fetchEmpDetails(selectedEmp.id, adminMonth);
    }, [selectedEmp, adminMonth, fetchEmpDetails]);

    /* ════════════════ Punch In / Out ════════════════ */
    const handlePunchIn = async () => {
        setLoading(true); setMessage({ type: '', text: '' });
        try {
            const res = await api.post('/attendance/punch-in');
            setMessage({ type: 'success', text: `✅ ${res.data.message}` });
            fetchMyPunchStatus(); fetchHistory();
        } catch (err) {
            const msg = err.response?.data?.message || 'Error punching in';
            setMessage({ type: 'error', text: msg });
            if (err.response?.data?.data) setPunchStatus(err.response.data.data);
        } finally { setLoading(false); }
    };

    const handlePunchOut = async () => {
        setLoading(true); setMessage({ type: '', text: '' });
        try {
            const res = await api.post('/attendance/punch-out');
            setMessage({ type: 'success', text: `✅ ${res.data.message}` });
            fetchMyPunchStatus(); fetchHistory();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Error punching out' });
        } finally { setLoading(false); }
    };


    /* ════════════════ Derived values ════════════════ */
    // Build attendance map for calendar
    const attendanceMap = {};
    attendanceHistory.forEach(r => {
        if (r.date) attendanceMap[r.date.split('T')[0]] = r.status;
    });

    /* ════════════════ Admin emp calendar map ════════════════ */
    const empAttMap = {};
    empAttendance.forEach(r => { if (r.date) empAttMap[r.date.split('T')[0]] = r.status; });
    const [admYear, admMonthNum] = adminMonth.split('-').map(Number);

    const leaveApproved = empLeaves.filter(l => l.status === 'approved');
    const leavePending = empLeaves.filter(l => l.status === 'pending');

    /* ════════════════ STAFF VIEW ════════════════ */
    if (!isAdmin) {
        const hasPunchedIn = !!punchStatus?.punch_in;
        const hasPunchedOut = !!punchStatus?.punch_out;
        const workHrs = punchStatus?.work_hours || 0;
        const fmtHours = (h) => `${Math.floor(h)}h ${Math.round((h % 1) * 60)}m`;

        // After 6 PM IST — punch-in window is closed
        const istHour = parseInt(clock.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }), 10);
        const isPastCutoff = istHour >= 18;

        return (
            <div className="space-y-6">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-md p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Attendance</h1>
                        <p className="text-gray-600 mt-1">Punch in when you arrive &amp; punch out when you leave</p>
                    </div>
                    {/* Live Clock */}
                    <div className="text-right">
                        <p className="text-3xl font-mono font-bold text-primary-700">
                            {clock.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                        </p>
                        <p className="text-sm text-gray-500">
                            {clock.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                </div>

                {/* Message */}
                {message.text && (
                    <div className={`p-4 rounded-xl border-l-4 flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 border-green-500 text-green-800' : 'bg-red-50 border-red-500 text-red-800'}`}>
                        <p className="text-sm font-medium">{message.text}</p>
                        <button onClick={() => setMessage({ type: '', text: '' })} className="ml-auto text-gray-400 hover:text-gray-600">✕</button>
                    </div>
                )}

                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Present', count: attendanceHistory.filter(a => a.status === 'present').length, color: 'from-green-500 to-green-600' },
                        { label: 'Absent', count: attendanceHistory.filter(a => a.status === 'absent').length, color: 'from-red-500 to-red-600' },
                        { label: 'Half Day', count: attendanceHistory.filter(a => a.status === 'half-day').length, color: 'from-yellow-400 to-yellow-500' },
                        { label: 'Leave', count: attendanceHistory.filter(a => a.status === 'leave').length, color: 'from-orange-400 to-orange-500' },
                    ].map(c => (
                        <div key={c.label} className={`card bg-gradient-to-br ${c.color} text-white`}>
                            <p className="text-sm opacity-90">{c.label}</p>
                            <p className="text-3xl font-bold mt-1">{c.count}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Punch In / Out Card */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-5">Today's Attendance</h3>

                        {/* Status display */}
                        {hasPunchedIn && (
                            <div className={`rounded-xl p-4 mb-5 ${hasPunchedOut
                                ? punchStatus.status === 'present' ? 'bg-green-50 border border-green-200'
                                    : punchStatus.status === 'half-day' ? 'bg-yellow-50 border border-yellow-200'
                                        : 'bg-red-50 border border-red-200'
                                : 'bg-blue-50 border border-blue-200'
                                }`}>
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Punch In */}
                                    <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                                        <p className="text-xs text-gray-500 font-medium mb-1">PUNCH IN</p>
                                        <p className="text-green-600 font-mono font-bold text-xl">{punchStatus.punch_in}</p>
                                        <div className="mt-1 w-2 h-2 bg-green-500 rounded-full mx-auto"></div>
                                    </div>
                                    {/* Punch Out */}
                                    <div className="text-center p-3 bg-white rounded-xl shadow-sm">
                                        <p className="text-xs text-gray-500 font-medium mb-1">PUNCH OUT</p>
                                        {hasPunchedOut
                                            ? <p className="text-red-600 font-mono font-bold text-xl">{punchStatus.punch_out}</p>
                                            : <p className="text-gray-300 font-mono font-bold text-xl">--:--:--</p>
                                        }
                                        <div className={`mt-1 w-2 h-2 rounded-full mx-auto ${hasPunchedOut ? 'bg-red-500' : 'bg-gray-200'}`}></div>
                                    </div>
                                </div>

                                {/* Work Hours */}
                                {hasPunchedOut && (
                                    <div className="mt-4 text-center">
                                        <p className="text-xs text-gray-500 font-medium">TOTAL WORKING HOURS</p>
                                        <p className="text-2xl font-bold text-gray-800">{fmtHours(workHrs)}</p>
                                        <span className={`text-xs px-3 py-1 rounded-full font-semibold capitalize ${punchStatus.status === 'present' ? 'bg-green-100 text-green-700'
                                            : punchStatus.status === 'half-day' ? 'bg-yellow-100 text-yellow-700'
                                                : 'bg-red-100 text-red-700'
                                            }`}>{punchStatus.status}</span>
                                    </div>
                                )}

                                {/* Still working indicator */}
                                {hasPunchedIn && !hasPunchedOut && (
                                    <div className="mt-4 text-center">
                                        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
                                            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                                            Currently Working
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Action Buttons */}
                        {!hasPunchedIn && !isPastCutoff && (
                            <button
                                onClick={handlePunchIn}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-5 rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover:shadow-lg transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                </svg>
                                {loading ? 'Punching In...' : 'Punch In'}
                            </button>
                        )}

                        {/* Past 4 PM & not punched in → show absent warning */}
                        {!hasPunchedIn && isPastCutoff && (
                            <div className="rounded-xl bg-red-50 border-2 border-red-200 p-5 text-center">
                                <div className="text-4xl mb-2">🚫</div>
                                <p className="text-red-700 font-bold text-lg">Punch-in Window Closed</p>
                                <p className="text-red-600 text-sm mt-1">
                                    Punch-in is only allowed <strong>before 6:00 PM</strong>.
                                </p>
                                <div className="mt-3 inline-flex items-center gap-2 bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm font-semibold">
                                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                    Auto-marked as <strong>&nbsp;Absent</strong>&nbsp;for today
                                </div>
                            </div>
                        )}

                        {hasPunchedIn && !hasPunchedOut && (
                            <button
                                onClick={handlePunchOut}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-5 rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover:shadow-lg transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                {loading ? 'Punching Out...' : 'Punch Out'}
                            </button>
                        )}

                        {hasPunchedIn && hasPunchedOut && (
                            <div className="text-center py-4">
                                <span className="text-4xl">🎉</span>
                                <p className="text-gray-600 font-medium mt-2">Attendance completed for today!</p>
                            </div>
                        )}

                        {/* Rule hint */}
                        <div className="mt-4 bg-gray-50 rounded-lg p-3 text-xs text-gray-500 space-y-1">
                            <p className="font-semibold text-gray-600">Attendance rules:</p>
                            <p>🟢 Punched in &amp; out (any duration) &rarr; <strong>Present</strong></p>
                            <p className="text-red-500 font-semibold pt-1 border-t border-gray-200">⏰ No punch-in by 6:00 PM &rarr; <strong>Auto Absent</strong></p>
                        </div>
                    </div>

                    {/* Calendar */}
                    <div className="card">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {new Date(calYear, calMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={() => { const d = new Date(calYear, calMonth - 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">‹</button>
                                <button onClick={() => { const d = new Date(calYear, calMonth + 1); if (d <= new Date()) { setCalYear(d.getFullYear()); setCalMonth(d.getMonth()); } }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">›</button>
                            </div>
                        </div>
                        <AttendanceCalendar
                            attendanceMap={(() => { const m = {}; attendanceHistory.forEach(r => { if (r.date) m[r.date.split('T')[0]] = r.status; }); return m; })()}
                            year={calYear} month={calMonth}
                        />
                        <div className="mt-4 flex flex-wrap gap-3">
                            {Object.entries(STATUS_STYLES).map(([key, val]) => (
                                <div key={key} className="flex items-center gap-1.5 text-xs text-gray-600">
                                    <span className={`inline-block w-3 h-3 rounded-full ${val.bg}`}></span>{val.label}
                                </div>
                            ))}
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                <span className="inline-block w-3 h-3 rounded-full bg-gray-100 ring-2 ring-primary-500"></span>Today
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    /* ════════════════ ADMIN VIEW ════════════════ */
    const presentToday = todayList.filter(r => r.status === 'present').length;
    const absentToday = todayList.filter(r => r.status === 'absent').length;
    const halfToday = todayList.filter(r => r.status === 'half-day').length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h1 className="text-3xl font-bold text-gray-900">Attendance Overview</h1>
                <p className="text-gray-600 mt-1">View per-employee attendance &amp; leave history</p>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-xl border-l-4 flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 border-green-500 text-green-800' : 'bg-red-50 border-red-500 text-red-800'}`}>
                    <p className="text-sm font-medium">{message.text}</p>
                    <button onClick={() => setMessage({ type: '', text: '' })} className="ml-auto text-gray-400 hover:text-gray-600">✕</button>
                </div>
            )}

            {/* Today Summary Cards */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Present Today', count: presentToday, color: 'from-green-500 to-green-600' },
                    { label: 'Absent Today', count: absentToday, color: 'from-red-500 to-red-600' },
                    { label: 'Half Day', count: halfToday, color: 'from-yellow-400 to-yellow-500' },
                ].map(c => (
                    <div key={c.label} className={`card bg-gradient-to-br ${c.color} text-white`}>
                        <p className="text-sm opacity-90">{c.label}</p>
                        <p className="text-3xl font-bold mt-1">{c.count}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Employee List */}
                <div className="card lg:col-span-1">
                    <h3 className="text-base font-semibold text-gray-900 mb-3">Select Employee</h3>
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                        {employees.map(emp => (
                            <button
                                key={emp.id}
                                onClick={() => setSelectedEmp(emp)}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${selectedEmp?.id === emp.id
                                    ? 'bg-primary-50 border border-primary-300'
                                    : 'hover:bg-gray-50 border border-transparent'
                                    }`}
                            >
                                <img
                                    src={emp.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=6366f1&color=fff&size=40`}
                                    alt={emp.name}
                                    className="h-9 w-9 rounded-full object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">{emp.name}</p>
                                    <p className="text-xs text-gray-500 truncate">{emp.role}</p>
                                </div>
                                <span className={`ml-auto shrink-0 w-2 h-2 rounded-full ${todayList.find(r => r.employee_id === emp.id)?.status === 'present' ? 'bg-green-500' :
                                    todayList.find(r => r.employee_id === emp.id)?.status === 'absent' ? 'bg-red-500' : 'bg-gray-300'
                                    }`}></span>
                            </button>
                        ))}
                        {employees.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No employees found</p>}
                    </div>
                </div>

                {/* Employee Details */}
                <div className="lg:col-span-2 space-y-4">
                    {!selectedEmp ? (
                        <div className="card flex flex-col items-center justify-center py-16 text-center">
                            <svg className="h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <p className="text-gray-500 font-medium">Select an employee to view their attendance &amp; leave history</p>
                        </div>
                    ) : (
                        <>
                            {/* Employee Header */}
                            <div className="card flex items-center gap-4">
                                <img
                                    src={selectedEmp.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedEmp.name)}&background=6366f1&color=fff&size=80`}
                                    alt={selectedEmp.name}
                                    className="h-14 w-14 rounded-full object-cover shrink-0"
                                />
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{selectedEmp.name}</h3>
                                    <p className="text-sm text-gray-500">{selectedEmp.role} • Joined {new Date(selectedEmp.joining_date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</p>
                                </div>
                                <div className="ml-auto">
                                    <input
                                        type="month"
                                        value={adminMonth}
                                        max={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`}
                                        onChange={e => setAdminMonth(e.target.value)}
                                        className="input-field text-sm"
                                    />
                                </div>
                            </div>

                            {adminLoading ? (
                                <div className="card flex justify-center py-10"><div className="spinner"></div></div>
                            ) : (
                                <>
                                    {/* Attendance Calendar */}
                                    <div className="card">
                                        <h4 className="text-base font-semibold text-gray-800 mb-4">
                                            Attendance — {new Date(admYear, admMonthNum - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                                        </h4>
                                        <AttendanceCalendar attendanceMap={empAttMap} year={admYear} month={admMonthNum - 1} />

                                        {/* Stats row */}
                                        <div className="flex flex-wrap gap-3 mt-4">
                                            {[
                                                { key: 'present', label: 'Present', color: 'bg-green-500' },
                                                { key: 'absent', label: 'Absent', color: 'bg-red-500' },
                                                { key: 'half-day', label: 'Half Day', color: 'bg-yellow-400' },
                                                { key: 'leave', label: 'Leave', color: 'bg-orange-400' },
                                            ].map(s => {
                                                const cnt = empAttendance.filter(a => a.status === s.key).length;
                                                return (
                                                    <div key={s.key} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                                                        <span className={`w-3 h-3 rounded-full ${s.color}`}></span>
                                                        <span className="text-xs text-gray-600">{s.label}:</span>
                                                        <span className="text-sm font-bold text-gray-800">{cnt}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Legend */}
                                        <div className="mt-2 flex flex-wrap gap-3">
                                            {Object.entries(STATUS_STYLES).map(([key, val]) => (
                                                <div key={key} className="flex items-center gap-1.5 text-xs text-gray-500">
                                                    <span className={`inline-block w-3 h-3 rounded-full ${val.bg}`}></span>
                                                    {val.label}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Leave History */}
                                    <div className="card">
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-base font-semibold text-gray-800">Leave History</h4>
                                            <div className="flex gap-3 text-xs">
                                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">✅ Approved: {leaveApproved.length}</span>
                                                <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">⏳ Pending: {leavePending.length}</span>
                                            </div>
                                        </div>

                                        {empLeaves.length === 0 ? (
                                            <p className="text-sm text-gray-400 text-center py-6">No leave records found</p>
                                        ) : (
                                            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                                                {empLeaves.map(leave => {
                                                    const start = new Date(leave.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
                                                    const end = new Date(leave.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                                                    const days = Math.ceil((new Date(leave.end_date) - new Date(leave.start_date)) / (1000 * 60 * 60 * 24)) + 1;
                                                    return (
                                                        <div key={leave.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                            <div className="shrink-0">
                                                                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${leave.status === 'approved' ? 'bg-green-100 text-green-700' :
                                                                    leave.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                                    }`}>{leave.status}</span>
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-sm font-medium text-gray-900 capitalize">{leave.leave_type} Leave</p>
                                                                <p className="text-xs text-gray-500">{start} → {end} <span className="font-semibold">({days} day{days > 1 ? 's' : ''})</span></p>
                                                                {leave.reason && <p className="text-xs text-gray-400 truncate mt-0.5">"{leave.reason}"</p>}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Today's Attendance List */}
            <div className="card">
                <h3 className="text-base font-semibold text-gray-900 mb-4">Today's Attendance Records</h3>
                {todayList.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-6">No attendance records for today</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead className="table-header">
                                <tr>
                                    <th className="table-header-cell">Employee</th>
                                    <th className="table-header-cell">Date</th>
                                    <th className="table-header-cell">Status</th>
                                    <th className="table-header-cell">Time</th>
                                    <th className="table-header-cell">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="table-body">
                                {todayList.map(r => (
                                    <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="table-cell">
                                            <div className="flex items-center gap-3">
                                                {r.photo_url && <img src={r.photo_url} alt={r.name} className="h-8 w-8 rounded-full object-cover" />}
                                                <span className="text-sm font-medium text-gray-900">{r.name || `Employee #${r.employee_id}`}</span>
                                            </div>
                                        </td>
                                        <td className="table-cell text-sm text-gray-600">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                                        <td className="table-cell">
                                            <span className={`badge ${r.status === 'present' ? 'badge-success' : r.status === 'absent' ? 'badge-danger' : 'badge-warning'}`}>
                                                {r.status}
                                            </span>
                                        </td>
                                        <td className="table-cell text-sm text-gray-500">
                                            {parseUTCTime(r.created_at)?.toLocaleTimeString('en-IN', {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                second: '2-digit',
                                                hour12: true
                                            })}
                                        </td>
                                        <td className="table-cell">
                                            <button
                                                onClick={() => deleteAttendance(r.id, r.name || `Employee #${r.employee_id}`, new Date(r.date).toLocaleDateString('en-IN'))}
                                                className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-400 transition-colors"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Attendance;
