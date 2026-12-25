import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Download, TrendingUp, ShoppingBag, Package, AlertTriangle, Calendar, Users } from 'lucide-react';
import { api, resolveImageUrl } from '../api/client';

const PIE_COLORS = ['#5A1019', '#C59B49', '#1D4635', '#1D3E8A', '#D96B27', '#9E1B52', '#4E266B'];

export default function AnalyticsTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const downloadCSV = (rows, filename) => {
    if (!rows || !rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSalesReport = async () => {
    const res = await api.get('/orders');
    const rows = (res.data || []).map((o) => ({
      OrderNumber: o.orderNumber,
      Customer: o.customerInfo?.fullName,
      City: o.customerInfo?.city,
      ItemsCount: o.items?.length,
      SubtotalINR: o.subtotal,
      FestDiscountINR: o.festDiscount,
      TotalINR: o.total,
      Payment: o.paymentMethod,
      Status: o.status,
      Date: new Date(o.createdAt).toLocaleDateString(),
    }));
    downloadCSV(rows, 'snehalayaa-sales-report.csv');
  };

  const exportInventoryReport = async () => {
    const res = await api.get('/products?limit=500&includeInactive=true');
    const rows = (res.data?.products || []).map((p) => ({
      ItemCode: p.itemCode,
      Name: p.name,
      Category: p.category?.name || p.categorySlug,
      Weave: p.weave,
      Color: p.colorName,
      PriceINR: p.price,
      DiscountPct: p.discountPercent,
      Stock: p.stock,
      SalesCount: p.salesCount,
      Active: p.isActive,
    }));
    downloadCSV(rows, 'snehalayaa-inventory-report.csv');
  };

  if (loading) return <div className="p-8 text-sm text-gray-500">Loading analytics report...</div>;
  if (!data) return <div className="p-8 text-sm text-red-600">Failed to load analytics.</div>;

  const { kpis, categoryBreakdown, colorBreakdown, topSellingProducts, lowStockProducts, ordersByStatus } = data;

  return (
    <div className="space-y-6">
      {/* Header + CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">Analytics &amp; Business Reports</h1>
          <p className="text-xs text-gray-500">Real-time store revenue, inventory health, weave &amp; colour demand</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={exportSalesReport}
            className="px-4 py-2 rounded-lg bg-white border border-[#C59B49] text-[#5A1019] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#FAF1E4]"
          >
            <Download size={14} /> Export Sales CSV
          </button>
          <button
            onClick={exportInventoryReport}
            className="px-4 py-2 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#420A11]"
          >
            <Download size={14} /> Export Inventory CSV
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Revenue', val: `₹${(kpis.totalRevenue || 0).toLocaleString('en-IN')}`, icon: TrendingUp, accent: 'text-emerald-700' },
          { label: 'Total Orders', val: kpis.totalOrders, sub: `${kpis.pendingOrders} pending`, icon: ShoppingBag, accent: 'text-[#5A1019]' },
          { label: 'Avg Order Value', val: `₹${(kpis.avgOrderValue || 0).toLocaleString('en-IN')}`, icon: TrendingUp, accent: 'text-[#9E782D]' },
          { label: 'Active Products', val: kpis.activeProducts, sub: `${kpis.totalCategories} categories`, icon: Package, accent: 'text-[#5A1019]' },
          { label: 'Stylist Sessions', val: kpis.scheduledAppointments, sub: 'Scheduled', icon: Calendar, accent: 'text-blue-700' },
          { label: 'Subscribers', val: kpis.totalSubscribers, sub: `${kpis.totalCustomers} customers`, icon: Users, accent: 'text-purple-700' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-xl p-4 border border-[#E6DAC8] shadow-xs">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{k.label}</span>
              <k.icon size={15} className={k.accent} />
            </div>
            <div className="text-2xl font-bold text-[#2B1B17] mt-2">{k.val}</div>
            {k.sub && <div className="text-[11px] text-gray-400 mt-0.5">{k.sub}</div>}
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#E6DAC8]">
          <h2 className="font-serif text-xl text-[#2B1B17] mb-4">Category-wise Products &amp; Sales</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0E8DC" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Products" fill="#5A1019" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sales" name="Units Sold" fill="#C59B49" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#E6DAC8]">
          <h2 className="font-serif text-xl text-[#2B1B17] mb-4">Catalogue by Color Family</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={colorBreakdown}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ _id, count }) => `${_id} (${count})`}
                >
                  {colorBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Selling & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-[#E6DAC8]">
          <h2 className="font-serif text-xl text-[#2B1B17] mb-4">Top Selling Sarees</h2>
          <div className="divide-y">
            {topSellingProducts.map((p) => (
              <div key={p._id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={resolveImageUrl(p.images?.[0])} alt="" className="w-10 h-12 rounded object-cover bg-[#FAF7F2]" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{p.name}</div>
                    <div className="text-[11px] text-gray-400">{p.itemCode} • {p.weave}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-[#5A1019]">{p.salesCount} sold</div>
                  <div className="text-[11px] text-gray-500">₹{p.price.toLocaleString('en-IN')}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#E6DAC8]">
          <h2 className="font-serif text-xl text-[#2B1B17] mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-600" /> Low Stock Alerts (≤ 2 left)
          </h2>
          <div className="divide-y">
            {lowStockProducts.map((p) => (
              <div key={p._id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{p.name}</div>
                  <div className="text-[11px] text-gray-400">{p.itemCode} • {p.weave}</div>
                </div>
                <span className={`px-2.5 py-1 rounded-full font-semibold ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                  {p.stock} left
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Order Status Summary</h3>
            <div className="flex flex-wrap gap-2">
              {ordersByStatus.map((os) => (
                <div key={os._id} className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border text-xs">
                  <strong>{os._id}:</strong> {os.count} (₹{os.revenue.toLocaleString('en-IN')})
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
