import React, { useState, useEffect, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileText, Table as TableIcon, Image as ImageIcon } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ProductModal from '../components/ProductModal';

const StockManagement = () => {
    const { isAdmin } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [stats, setStats] = useState({
        total: 0,
        low: 0,
        value: 0
    });

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/products');
            setProducts(response.data.data);
            
            // Calculate stats for the header
            const items = response.data.data;
            setStats({
                total: items.length,
                low: items.filter(p => p.quantity < 5).length,
                value: items.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0)
            });
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const exportToExcel = () => {
        const data = filteredProducts.map(p => ({
            Name: p.name,
            Category: p.category,
            Quantity: p.quantity,
            Price: p.price,
            Value: p.quantity * p.price,
            Supplier: p.supplier
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Stock Report");
        XLSX.writeFile(wb, `Inventory_Report_${new Date().toLocaleDateString()}.xlsx`);
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Inventory Management Report", 14, 15);
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);
        
        const tableData = filteredProducts.map(p => [
            p.name,
            p.category,
            p.quantity.toString(),
            `Rs. ${p.price}`,
            `Rs. ${p.quantity * p.price}`,
            p.supplier || 'N/A'
        ]);

        autoTable(doc, {
            startY: 30,
            head: [['Product', 'Category', 'Qty', 'Price', 'Value', 'Supplier']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [14, 165, 233] }
        });

        doc.save(`Inventory_Report_${new Date().toLocaleDateString()}.pdf`);
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"?\nThis will remove it from the inventory permanently.`)) return;

        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Failed to delete product');
        }
    };

    const handleEdit = (product) => {
        setSelectedProduct(product);
        setShowModal(true);
    };

    const handleAdd = () => {
        setSelectedProduct(null);
        setShowModal(true);
    };

    const handleModalClose = (refresh) => {
        setShowModal(false);
        setSelectedProduct(null);
        if (refresh) {
            fetchProducts();
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter(p => 
            p.name.toLowerCase().includes(search.toLowerCase()) || 
            p.category.toLowerCase().includes(search.toLowerCase()) ||
            p.supplier.toLowerCase().includes(search.toLowerCase())
        );
    }, [products, search]);

    const [activeTab, setActiveTab] = useState('stock'); // 'stock' or 'history'
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const fetchHistory = useCallback(async () => {
        try {
            setHistoryLoading(true);
            const response = await api.get('/products/history');
            setHistory(response.data.data);
        } catch (error) {
            console.error('Error fetching stock history:', error);
        } finally {
            setHistoryLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'history') {
            fetchHistory();
        }
    }, [activeTab, fetchHistory]);

    return (
        <div className="space-y-6 animate-fade-in text-gray-800">
            {/* Header / Stats */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Inventory Management</h1>
                        <p className="text-gray-500 mt-1 font-medium italic">Track, manage, and audit your stock levels</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        {activeTab === 'stock' && (
                            <div className="flex space-x-2 mr-2">
                                <button onClick={exportToExcel} className="p-2.5 rounded-xl bg-gray-50 text-emerald-600 border border-gray-100 hover:bg-emerald-50 transition-all shadow-sm" title="Export to Excel">
                                    <TableIcon className="h-5 w-5" />
                                </button>
                                <button onClick={exportToPDF} className="p-2.5 rounded-xl bg-gray-50 text-rose-600 border border-gray-100 hover:bg-rose-50 transition-all shadow-sm" title="Export to PDF">
                                    <FileText className="h-5 w-5" />
                                </button>
                            </div>
                        )}
                        {isAdmin() && (
                            <button onClick={handleAdd} className="btn-primary flex items-center shadow-lg shadow-primary-200">
                                <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add Product
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                    <div className="stats-card-premium bg-blue-50/40 hover:bg-blue-50 transition-colors border-blue-100/50">
                        <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">Total SKU</p>
                        <p className="text-3xl font-black text-blue-900 mt-1">{stats.total}</p>
                    </div>
                    <div className="stats-card-premium bg-amber-50/40 hover:bg-amber-50 transition-colors border-amber-100/50">
                        <p className="text-xs font-bold text-amber-500 uppercase tracking-widest">Low Stock Items</p>
                        <p className="text-3xl font-black text-amber-900 mt-1">{stats.low}</p>
                    </div>
                    <div className="stats-card-premium bg-emerald-50/40 hover:bg-emerald-50 transition-colors border-emerald-100/50">
                        <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Inventory Valuation</p>
                        <p className="text-3xl font-black text-emerald-900 mt-1">₹{stats.value?.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            {/* Tabs & Search */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div className="bg-gray-100/50 p-1.5 rounded-2xl inline-flex shadow-inner border border-gray-200/50">
                    <button 
                        onClick={() => setActiveTab('stock')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'stock' ? 'bg-white text-primary-600 shadow-md ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'}`}
                    >
                        Current Stock
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'history' ? 'bg-white text-primary-600 shadow-md ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'}`}
                    >
                        Activity Log
                    </button>
                </div>

                {activeTab === 'stock' && (
                    <div className="relative w-full lg:max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            className="input-field border-gray-200 focus:border-primary-500 focus:ring-primary-500/20 pl-11 shadow-sm"
                            placeholder="Filter by name, category, or supplier..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                )}
            </div>

            {/* Content Area */}
            {activeTab === 'stock' ? (
                <>
                    {/* Low Stock Alert */}
                    {stats.low > 0 && !loading && (
                        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center space-x-4 shadow-sm animate-pulse-gentle">
                            <div className="bg-red-100 p-2.5 rounded-xl text-red-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-red-900">Urgent: Low Stock Warning</h3>
                                <p className="text-sm text-red-700">There are {stats.low} items falling below the threshold of 5 units. Consider restocking immediately.</p>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-80 bg-white rounded-3xl shadow-sm border border-gray-100">
                            <div className="spinner-large"></div>
                            <p className="text-gray-400 mt-6 font-bold tracking-widest uppercase text-xs animate-pulse">Syncing Inventory...</p>
                        </div>
                    ) : (
                        <div className="table-container bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="table min-w-full">
                                    <thead className="bg-gray-50/70 border-b border-gray-100">
                                        <tr>
                                            <th className="table-header-cell px-6 py-5 text-left uppercase text-[10px] tracking-widest text-gray-500 font-black">Product Details</th>
                                            <th className="table-header-cell px-6 py-5 text-center uppercase text-[10px] tracking-widest text-gray-500 font-black">Quantity</th>
                                            <th className="table-header-cell px-6 py-5 text-right uppercase text-[10px] tracking-widest text-gray-500 font-black">Unit Price</th>
                                            <th className="table-header-cell px-6 py-5 text-right uppercase text-[10px] tracking-widest text-gray-500 font-black">Value</th>
                                            <th className="table-header-cell px-6 py-5 text-left uppercase text-[10px] tracking-widest text-gray-500 font-black">Supplier Info</th>
                                            {isAdmin() && <th className="table-header-cell px-6 py-5 text-center uppercase text-[10px] tracking-widest text-gray-500 font-black">Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 border-b border-gray-100">
                                         {filteredProducts.map((p) => (
                                             <tr key={p.id} className="hover:bg-primary-50/20 transition-all duration-200 group">
                                                 <td className="px-6 py-5">
                                                     <div className="flex items-center space-x-4">
                                                         <div className="h-12 w-12 rounded-2xl bg-gray-50 border border-gray-100 flex-shrink-0 overflow-hidden shadow-inner flex items-center justify-center">
                                                             {p.image ? (
                                                                 <img src={p.image} alt={p.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                             ) : (
                                                                 <ImageIcon className="h-6 w-6 text-gray-200" />
                                                             )}
                                                         </div>
                                                         <div>
                                                             <div className="font-black text-gray-900 group-hover:text-primary-600 transition-colors uppercase text-sm tracking-tight">{p.name}</div>
                                                             <div className="text-[10px] text-primary-500 font-black mt-0.5 tracking-widest uppercase">{p.category}</div>
                                                         </div>
                                                     </div>
                                                 </td>
                                                 <td className="px-6 py-5 text-center">
                                                     <div className="flex flex-col items-center">
                                                         <span className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full text-[10px] font-black shadow-sm ring-1 ring-inset ${
                                                             p.quantity === 0 
                                                                 ? 'bg-red-600 text-white ring-red-600 animate-pulse' 
                                                                 : p.quantity < 5 
                                                                     ? 'bg-orange-50 text-orange-700 ring-orange-200' 
                                                                     : 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                         }`}>
                                                             {p.quantity === 0 ? 'OUT OF STOCK' : `${p.quantity} UNITS`}
                                                         </span>
                                                         {p.quantity < 5 && p.quantity > 0 && <span className="text-[8px] font-black text-orange-500 mt-1 uppercase">Restock Soon</span>}
                                                     </div>
                                                 </td>
                                                 <td className="px-6 py-5 text-right font-bold text-gray-600 tabular-nums">₹{p.price?.toLocaleString()}</td>
                                                 <td className="px-6 py-5 text-right font-black text-gray-900 tabular-nums">₹{(p.quantity * p.price)?.toLocaleString()}</td>
                                                 <td className="px-6 py-5">
                                                     <div className="flex flex-col">
                                                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5">Supplier</span>
                                                         <div className="text-xs font-bold text-gray-700 truncate max-w-[150px]">{p.supplier || 'Not Specified'}</div>
                                                     </div>
                                                 </td>
                                                 {isAdmin() && (
                                                     <td className="px-6 py-5 text-center">
                                                         <div className="flex justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                                             <button onClick={() => handleEdit(p)} className="p-2.5 rounded-xl bg-white text-primary-600 shadow-md border border-gray-100 hover:bg-primary-600 hover:text-white transition-all transform hover:scale-110" title="Edit Product"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                                                             <button onClick={() => handleDelete(p.id, p.name)} className="p-2.5 rounded-xl bg-white text-rose-600 shadow-md border border-gray-100 hover:bg-rose-600 hover:text-white transition-all transform hover:scale-110" title="Delete Product"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                                         </div>
                                                     </td>
                                                 )}
                                             </tr>
                                         ))}
                                     </tbody>
                                </table>
                                {filteredProducts.length === 0 && (
                                    <div className="py-24 text-center bg-gray-50/50">
                                        <div className="inline-block p-6 bg-white rounded-full shadow-inner mb-6 text-gray-200">
                                            <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                                        </div>
                                        <h3 className="text-xl font-black text-gray-900">Inventory Empty</h3>
                                        <p className="text-gray-400 mt-2 max-w-sm mx-auto font-medium">No results found matching your criteria. Try adjusting your filters or add new stock.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="table-container bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    {historyLoading ? (
                        <div className="flex flex-col items-center justify-center h-80">
                            <div className="spinner-large"></div>
                            <p className="text-gray-400 mt-6 font-black tracking-widest uppercase text-[10px] animate-pulse">Retrieving Logs...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="table min-w-full">
                                <thead className="bg-gray-50/70 border-b border-gray-100">
                                    <tr>
                                        <th className="table-header-cell px-6 py-5 text-left uppercase text-[10px] tracking-widest text-gray-500 font-black">Timestamp</th>
                                        <th className="table-header-cell px-6 py-5 text-left uppercase text-[10px] tracking-widest text-gray-500 font-black">Item</th>
                                        <th className="table-header-cell px-6 py-5 text-center uppercase text-[10px] tracking-widest text-gray-500 font-black">Type</th>
                                        <th className="table-header-cell px-6 py-5 text-center uppercase text-[10px] tracking-widest text-gray-500 font-black">Movement</th>
                                        <th className="table-header-cell px-6 py-5 text-center uppercase text-[10px] tracking-widest text-gray-500 font-black">Result</th>
                                        <th className="table-header-cell px-6 py-5 text-left uppercase text-[10px] tracking-widest text-gray-500 font-black">Narrative</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {history.map((h) => (
                                        <tr key={h.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-gray-400">
                                                {new Date(h.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-black text-gray-900">{h.product_name}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                                    h.change_type === 'IN' ? 'bg-emerald-50 text-emerald-600' : 
                                                    h.change_type === 'OUT' ? 'bg-orange-50 text-orange-600' : 
                                                    h.change_type === 'ADJUSTMENT' ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-600'
                                                }`}>
                                                    {h.change_type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center font-black text-sm">
                                                <span className={h.change_type === 'IN' ? 'text-emerald-600' : h.change_type === 'OUT' ? 'text-orange-600' : 'text-gray-900'}>
                                                    {h.change_type === 'IN' ? '+' : h.change_type === 'OUT' ? '-' : ''}{h.quantity_changed}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">New Balance</span>
                                                    <span className="text-sm font-black text-primary-700">{h.new_quantity}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-xs font-medium text-gray-500 italic">"{h.reason || 'No specific reason provided'}"</p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {history.length === 0 && (
                                <div className="py-24 text-center bg-gray-50/50">
                                    <h3 className="text-lg font-black text-gray-400 uppercase tracking-widest">No activity logged yet</h3>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <ProductModal
                    product={selectedProduct}
                    onClose={handleModalClose}
                />
            )}
        </div>
    );
};

export default StockManagement;
