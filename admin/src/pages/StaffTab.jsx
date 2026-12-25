import { useEffect, useState } from 'react';
import { UserPlus, MessageCircle, Copy, Check, Trash2, Pencil, X, Shield } from 'lucide-react';
import { api } from '../api/client';

const PERMISSION_OPTIONS = [
  { id: 'analytics', label: 'Analytics & Reports' },
  { id: 'products', label: 'Products & Classification' },
  { id: 'categories', label: 'Categories & Mega-Menu' },
  { id: 'banners', label: 'Carousels & Banners' },
  { id: 'designs', label: 'Card & Category Designs' },
  { id: 'orders', label: 'Orders & WhatsApp Bill' },
  { id: 'crm', label: 'CRM (Customers)' },
  { id: 'erp', label: 'ERP (Stock & Weavers)' },
  { id: 'reviews', label: 'Reviews & Photos' },
  { id: 'appointments', label: 'Virtual Bookings' },
];

const ADMIN_BASE_URL = window.location.origin;

export default function StaffTab() {
  const [staffList, setStaffList] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    permissions: ['products', 'orders'],
  });
  const [createdInfo, setCreatedInfo] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const load = () => api.get('/staff').then((res) => setStaffList(res.data || []));
  useEffect(() => { load(); }, []);

  const togglePerm = (permId) => {
    setForm((prev) => {
      const has = prev.permissions.includes(permId);
      return {
        ...prev,
        permissions: has ? prev.permissions.filter((p) => p !== permId) : [...prev.permissions, permId],
      };
    });
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ fullName: '', email: '', mobile: '', password: '', permissions: ['products', 'orders'] });
    setModalOpen(true);
  };

  const openEdit = (st) => {
    setEditingId(st._id);
    setForm({
      fullName: st.fullName,
      email: st.email,
      mobile: st.mobile || '',
      password: '',
      permissions: st.permissions || [],
    });
    setModalOpen(true);
  };

  const buildStaffLoginUrl = (email) => `${ADMIN_BASE_URL}/?staff=1&email=${encodeURIComponent(email)}`;

  const shareOnWhatsApp = (staffObj, plainPassword = '') => {
    const rawPhone = (staffObj.mobile || '').replace(/[^0-9]/g, '');
    const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    const permNames = (staffObj.permissions || [])
      .map((p) => PERMISSION_OPTIONS.find((o) => o.id === p)?.label || p)
      .join(', ');

    const msg = [
      `*SNEHALAYAA SILKS — STAFF LOGIN ACCESS*`,
      `Hello *${staffObj.fullName}*, your staff dashboard account is ready!`,
      ``,
      `Login URL: ${buildStaffLoginUrl(staffObj.email)}`,
      `Staff ID / Email: *${staffObj.email}*`,
      plainPassword ? `Password: *${plainPassword}*` : `(Use your assigned password)`,
      `Permissions: ${permNames || 'None'}`,
    ].join('\n');

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/staff/${editingId}`, payload);
        setModalOpen(false);
      } else {
        const res = await api.post('/staff', form);
        setModalOpen(false);
        setCreatedInfo({ ...res.data, plainPassword: form.password });
      }
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving staff account');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this staff account?')) return;
    await api.delete(`/staff/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">Staff Accounts &amp; Permissions</h1>
          <p className="text-xs text-gray-500">
            Create staff logins with restricted permissions, generate login URLs, and share credentials directly on WhatsApp
          </p>
        </div>
        <button
          onClick={openNew}
          className="px-4 py-2.5 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#420A11]"
        >
          <UserPlus size={15} /> Create Staff Login
        </button>
      </div>

      {/* Newly Created Staff Share Banner */}
      {createdInfo && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-emerald-900 text-sm">
              Staff Account Created: {createdInfo.fullName}
            </div>
            <div className="text-emerald-800">
              ID: <strong>{createdInfo.email}</strong> • Password: <strong>{createdInfo.plainPassword}</strong>
            </div>
            <div className="text-[11px] font-mono text-emerald-700 break-all">
              Login URL: {buildStaffLoginUrl(createdInfo.email)}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => shareOnWhatsApp(createdInfo, createdInfo.plainPassword)}
              className="px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold flex items-center gap-1.5"
            >
              <MessageCircle size={14} /> Share on WhatsApp
            </button>
            <button onClick={() => setCreatedInfo(null)} className="px-3 py-2 rounded-lg border bg-white">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Staff Cards */}
      {staffList.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-[#E6DAC8] text-xs text-gray-500">
          No staff accounts created yet. Click &ldquo;Create Staff Login&rdquo; to add store staff.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {staffList.map((st) => {
            const url = buildStaffLoginUrl(st.email);
            return (
              <div key={st._id} className="bg-white rounded-2xl p-5 border border-[#E6DAC8] space-y-3 shadow-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif text-2xl text-[#2B1B17]">{st.fullName}</h3>
                    <div className="text-xs text-gray-500">{st.email}</div>
                    {st.mobile && <div className="text-[11px] text-[#5A1019] font-medium mt-0.5">WhatsApp: {st.mobile}</div>}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(st)} className="p-1.5 rounded hover:bg-gray-100 text-[#5A1019]"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(st._id)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 size={14} /></button>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1">
                    <Shield size={11} /> Granted Permissions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(st.permissions || []).map((p) => (
                      <span key={p} className="px-2 py-0.5 rounded-full bg-[#FAF1E4] text-[#5A1019] text-[10px] font-semibold">
                        {PERMISSION_OPTIONS.find((o) => o.id === p)?.label || p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(url);
                      setCopiedId(st._id);
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="flex-1 py-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 hover:bg-[#FAF7F2]"
                  >
                    {copiedId === st._id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                    {copiedId === st._id ? 'URL Copied' : 'Copy Login URL'}
                  </button>
                  <button
                    onClick={() => shareOnWhatsApp(st)}
                    className="flex-1 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <MessageCircle size={12} /> Share WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-2xl text-[#5A1019]">{editingId ? 'Edit Staff Access' : 'Create Staff Account'}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Staff Name *</label>
                  <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Karthik" className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">WhatsApp Number *</label>
                  <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="e.g. 9876543210" className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Staff Login ID / Email *</label>
                  <input required type="email" disabled={Boolean(editingId)} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="karthik@snehalayaasilks.com" className="w-full mt-1 border rounded-lg px-3 py-2 disabled:bg-gray-100" />
                </div>
                <div>
                  <label className="font-semibold">{editingId ? 'New Password (optional)' : 'Password *'}</label>
                  <input required={!editingId} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create password" className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-2">Allowed Permissions (Only selected tabs will be accessible)</label>
                <div className="grid grid-cols-2 gap-2 bg-[#FAF7F2] p-3 rounded-xl border border-[#E6DAC8]">
                  {PERMISSION_OPTIONS.map((perm) => (
                    <label key={perm.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.permissions.includes(perm.id)}
                        onChange={() => togglePerm(perm.id)}
                        className="accent-[#5A1019]"
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#5A1019] text-white font-semibold">
                  {editingId ? 'Update Staff' : 'Create & Generate Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
