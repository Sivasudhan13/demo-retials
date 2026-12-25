import { useEffect, useState } from 'react';
import { Warehouse, Truck, AlertTriangle, IndianRupee, Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/client';

export default function ERPTab() {
  const [data, setData] = useState(null);
  const [subTab, setSubTab] = useState('inventory');
  const [supModal, setSupModal] = useState(false);
  const [poModal, setPoModal] = useState(false);
  const [supForm, setSupForm] = useState({ name: '', cluster: 'Kanchipuram', contactPerson: '', phone: '', weaveSpecialty: 'Pure Mulberry Silk', gstin: '' });
  const [poForm, setPoForm] = useState({ supplier: '', itemName: '', quantity: 10, unitCost: 8500, expectedDate: '' });

  const load = () => api.get('/erp/overview').then((res) => setData(res.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  if (!data) return <div className="p-8 text-xs text-gray-500">Loading ERP ledger...</div>;

  const { kpis, products, suppliers, purchaseOrders } = data;

  const adjustStock = async (id, newStock) => {
    await api.put(`/erp/stock/${id}`, { stock: Math.max(0, newStock) });
    load();
  };

  const addSupplier = async (e) => {
    e.preventDefault();
    await api.post('/erp/suppliers', supForm);
    setSupModal(false);
    setSupForm({ name: '', cluster: 'Kanchipuram', contactPerson: '', phone: '', weaveSpecialty: 'Pure Mulberry Silk', gstin: '' });
    load();
  };

  const createPO = async (e) => {
    e.preventDefault();
    await api.post('/erp/purchase-orders', poForm);
    setPoModal(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">ERP — Inventory, Weavers &amp; Purchase Orders</h1>
          <p className="text-xs text-gray-500">Manage stock valuation, handloom weaver clusters, restocking &amp; supplier purchase orders</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setSupModal(true)} className="px-4 py-2 rounded-lg border border-[#5A1019] text-[#5A1019] text-xs font-semibold flex items-center gap-1">
            <Plus size={14} /> Add Weaver / Supplier
          </button>
          <button
            onClick={() => {
              setPoForm({ supplier: suppliers[0]?._id || '', itemName: '', quantity: 10, unitCost: 8500, expectedDate: '' });
              setPoModal(true);
            }}
            className="px-4 py-2 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus size={14} /> New Purchase Order
          </button>
        </div>
      </div>

      {/* ERP KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Inventory Valuation', val: `₹${(kpis.totalInventoryValue || 0).toLocaleString('en-IN')}`, icon: IndianRupee },
          { label: 'Total Stock Units', val: `${kpis.totalStockUnits} (${kpis.totalSKUs} SKUs)`, icon: Warehouse },
          { label: 'Low Stock Alerts', val: kpis.lowStockCount, icon: AlertTriangle },
          { label: 'Weavers & Open POs', val: `${kpis.totalSuppliers} / ${kpis.openPOs}`, icon: Truck },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-xl p-4 border border-[#E6DAC8]">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{k.label}</span>
              <k.icon size={15} className="text-[#5A1019]" />
            </div>
            <div className="text-xl font-bold text-[#2B1B17] mt-1.5">{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2">
        {[
          { id: 'inventory', label: 'Stock & Valuation' },
          { id: 'suppliers', label: `Weavers & Suppliers (${suppliers.length})` },
          { id: 'pos', label: `Purchase Orders (${purchaseOrders.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              subTab === t.id ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white border-[#E6DAC8]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'inventory' && (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b uppercase text-[10px] text-gray-600">
              <tr>
                <th className="p-3.5">SKU / Saree</th>
                <th className="p-3.5">Weave</th>
                <th className="p-3.5">Unit Price</th>
                <th className="p-3.5">Stock Value</th>
                <th className="p-3.5 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="p-3.5">
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-[11px] text-gray-400">{p.itemCode}</div>
                  </td>
                  <td className="p-3.5">{p.weave}</td>
                  <td className="p-3.5">₹{p.price.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 font-semibold">₹{(p.price * p.stock).toLocaleString('en-IN')}</td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex items-center gap-2 border rounded-lg px-2 py-1">
                      <button onClick={() => adjustStock(p._id, p.stock - 1)} className="px-1.5 font-bold">−</button>
                      <span className={`font-bold ${p.stock <= 2 ? 'text-red-600' : ''}`}>{p.stock}</span>
                      <button onClick={() => adjustStock(p._id, p.stock + 1)} className="px-1.5 font-bold">+</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {suppliers.map((s) => (
            <div key={s._id} className="bg-white rounded-2xl p-4 border border-[#E6DAC8] space-y-1.5 text-xs">
              <div className="flex justify-between items-start">
                <h3 className="font-serif text-xl text-[#5A1019]">{s.name}</h3>
                <button onClick={async () => { await api.delete(`/erp/suppliers/${s._id}`); load(); }} className="text-red-600">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="text-gray-500">Cluster: <strong>{s.cluster}</strong> • {s.weaveSpecialty}</div>
              <div>Contact: {s.contactPerson} ({s.phone})</div>
              {s.gstin && <div className="text-[11px] font-mono text-gray-500">GSTIN: {s.gstin}</div>}
            </div>
          ))}
        </div>
      )}

      {subTab === 'pos' && (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b uppercase text-[10px] text-gray-600">
              <tr>
                <th className="p-3.5">PO #</th>
                <th className="p-3.5">Weaver / Supplier</th>
                <th className="p-3.5">Item &amp; Qty</th>
                <th className="p-3.5">Total Cost</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {purchaseOrders.map((po) => (
                <tr key={po._id}>
                  <td className="p-3.5 font-semibold text-[#5A1019]">{po.poNumber}</td>
                  <td className="p-3.5">{po.supplier?.name || '—'}</td>
                  <td className="p-3.5">{po.itemName} (×{po.quantity})</td>
                  <td className="p-3.5 font-bold">₹{po.totalCost.toLocaleString('en-IN')}</td>
                  <td className="p-3.5">
                    <select
                      value={po.status}
                      onChange={async (e) => { await api.put(`/erp/purchase-orders/${po._id}`, { status: e.target.value }); load(); }}
                      className="border rounded-lg px-2 py-1 bg-white font-semibold"
                    >
                      {['Ordered', 'Received', 'Paid', 'Cancelled'].map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Supplier Modal */}
      {supModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="font-serif text-2xl text-[#5A1019]">Add Weaver / Supplier</h2>
              <button onClick={() => setSupModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={addSupplier} className="space-y-3">
              <input required placeholder="Weaver / Loom Name *" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <input required placeholder="Phone *" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <input placeholder="Cluster (e.g. Kanchipuram, Varanasi)" value={supForm.cluster} onChange={(e) => setSupForm({ ...supForm, cluster: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <input placeholder="Weave Specialty" value={supForm.weaveSpecialty} onChange={(e) => setSupForm({ ...supForm, weaveSpecialty: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <input placeholder="GSTIN (optional)" value={supForm.gstin} onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-[#5A1019] text-white font-semibold">Save Supplier</button>
            </form>
          </div>
        </div>
      )}

      {/* New PO Modal */}
      {poModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="font-serif text-2xl text-[#5A1019]">Create Purchase Order</h2>
              <button onClick={() => setPoModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={createPO} className="space-y-3">
              <select required value={poForm.supplier} onChange={(e) => setPoForm({ ...poForm, supplier: e.target.value })} className="w-full border rounded-lg px-3 py-2 bg-white">
                <option value="">Select Supplier *</option>
                {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.cluster})</option>)}
              </select>
              <input required placeholder="Saree / Loom Batch Name *" value={poForm.itemName} onChange={(e) => setPoForm({ ...poForm, itemName: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <div className="grid grid-cols-2 gap-2">
                <input required type="number" min="1" placeholder="Qty" value={poForm.quantity} onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })} className="border rounded-lg px-3 py-2" />
                <input required type="number" min="0" placeholder="Unit Cost (₹)" value={poForm.unitCost} onChange={(e) => setPoForm({ ...poForm, unitCost: e.target.value })} className="border rounded-lg px-3 py-2" />
              </div>
              <input type="date" value={poForm.expectedDate} onChange={(e) => setPoForm({ ...poForm, expectedDate: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
              <button type="submit" className="w-full py-2.5 rounded-lg bg-[#5A1019] text-white font-semibold">Issue Purchase Order</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
