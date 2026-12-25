import { useState } from 'react';
import {
  BarChart3,
  Package,
  FolderTree,
  Images,
  ShoppingBag,
  Video,
  Star,
  Users,
  Palette,
  HeartHandshake,
  Warehouse,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { api } from './api/client';
import AnalyticsTab from './pages/AnalyticsTab';
import ProductsTab from './pages/ProductsTab';
import CategoriesTab from './pages/CategoriesTab';
import BannersTab from './pages/BannersTab';
import DesignTab from './pages/DesignTab';
import CRMTab from './pages/CRMTab';
import ERPTab from './pages/ERPTab';
import StaffTab from './pages/StaffTab';
import { AppointmentsTab, OrdersTab, ReviewsTab } from './pages/OrdersAndMoreTab';

const ALL_NAV = [
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'banners', label: 'Carousels & Banners', icon: Images },
  { id: 'designs', label: 'Card & Category Designs', icon: Palette },
  { id: 'orders', label: 'Orders & WhatsApp', icon: ShoppingBag },
  { id: 'crm', label: 'CRM (Customers)', icon: HeartHandshake },
  { id: 'erp', label: 'ERP (Stock & Weavers)', icon: Warehouse },
  { id: 'reviews', label: 'Reviews & Photos', icon: Star },
  { id: 'appointments', label: 'Virtual Bookings', icon: Video },
  { id: 'staff', label: 'Staff & Permissions', icon: Users, adminOnly: true },
];

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const prefillEmail = params.get('email');
  const isStaffUrl = params.get('staff') === '1' || Boolean(prefillEmail);

  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('snh_admin_user');
    return saved ? JSON.parse(saved) : null;
  });

  const allowedNav = admin
    ? ALL_NAV.filter((item) => {
        if (admin.role === 'admin') return true;
        if (item.adminOnly) return false;
        return (admin.permissions || []).includes(item.id);
      })
    : [];

  const [tab, setTab] = useState(() => allowedNav[0]?.id || 'analytics');
  const [email, setEmail] = useState(prefillEmail || (isStaffUrl ? '' : 'admin@snehalayaasilks.com'));
  const [password, setPassword] = useState(isStaffUrl ? '' : 'Admin@123');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.role !== 'admin' && res.data.role !== 'staff') {
        return setError('Access denied: Admin or Staff account required');
      }
      localStorage.setItem('snh_admin_token', res.data.token);
      localStorage.setItem('snh_admin_user', JSON.stringify(res.data));
      setAdmin(res.data);

      const firstAllowed = ALL_NAV.find(
        (n) => res.data.role === 'admin' || (!n.adminOnly && (res.data.permissions || []).includes(n.id))
      );
      if (firstAllowed) setTab(firstAllowed.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('snh_admin_token');
    localStorage.removeItem('snh_admin_user');
    setAdmin(null);
  };

  if (!admin) {
    return (
      <div className="min-h-screen bg-[#420A11] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl space-y-6">
          <div className="text-center">
            <div className="font-serif text-3xl text-[#5A1019] font-bold tracking-wider">DEMO SILKS</div>
            <div className="text-xs text-[#9E782D] uppercase tracking-widest mt-1">
              {isStaffUrl ? 'Staff Portal Login' : 'Admin & Staff Control Center'}
            </div>
          </div>
          {error && <div className="text-xs bg-red-50 text-red-700 p-3 rounded-lg border border-red-200">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold">Email / Staff ID</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full mt-1 border rounded-lg px-3.5 py-2.5" />
            </div>
            <div>
              <label className="font-semibold">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mt-1 border rounded-lg px-3.5 py-2.5" />
            </div>
            <button type="submit" className="w-full py-3 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white font-semibold text-sm">
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8F5F0]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#5A1019] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-white/15">
            <div className="font-serif text-2xl tracking-wider font-semibold">DEMO SILKS</div>
            <div className="text-[10px] tracking-[0.22em] text-[#DFC07B] uppercase">
              {admin.role === 'staff' ? `Staff: ${admin.fullName}` : 'Admin Suite'}
            </div>
          </div>
          <nav className="p-3 space-y-1">
            {allowedNav.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition ${
                  tab === item.id ? 'bg-[#DFC07B] text-[#2B1B17] font-semibold' : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-white/15 space-y-2">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs"
          >
            <span>View Storefront</span>
            <ExternalLink size={13} />
          </a>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-200 hover:bg-white/10"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        {tab === 'analytics' && <AnalyticsTab />}
        {tab === 'products' && <ProductsTab />}
        {tab === 'categories' && <CategoriesTab />}
        {tab === 'banners' && <BannersTab />}
        {tab === 'designs' && <DesignTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'crm' && <CRMTab />}
        {tab === 'erp' && <ERPTab />}
        {tab === 'reviews' && <ReviewsTab />}
        {tab === 'appointments' && <AppointmentsTab />}
        {tab === 'staff' && admin.role === 'admin' && <StaffTab />}
      </main>
    </div>
  );
}
