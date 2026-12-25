import { useEffect, useState } from 'react';
import { Users, Crown, Repeat, Mail, MessageCircle, Search } from 'lucide-react';
import { api } from '../api/client';

export default function CRMTab() {
  const [data, setData] = useState(null);
  const [subTab, setSubTab] = useState('customers');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/crm/overview').then((res) => setData(res.data)).catch(() => {});
  }, []);

  if (!data) return <div className="p-8 text-xs text-gray-500">Loading CRM data...</div>;

  const { kpis, customers, subscribers } = data;
  const filteredCustomers = customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.city || '').toLowerCase().includes(search.toLowerCase())
  );

  const sendWhatsAppFollowUp = (c) => {
    const raw = (c.phone || '').replace(/[^0-9]/g, '');
    const phone = raw.length === 10 ? `91${raw}` : raw;
    const msg = encodeURIComponent(
      `Namaste ${c.fullName}! Thank you for being a valued ${c.tier} at Demo Silks. Explore our latest Kanjivaram & Festive collections at http://localhost:5173`
    );
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#5A1019]">CRM — Customer Relationship Management</h1>
        <p className="text-xs text-gray-500">Customer 360° profiles, VIP patron tiers, WhatsApp engagement &amp; newsletter subscribers</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', val: kpis.totalCustomers, icon: Users },
          { label: 'VIP Patrons (≥₹50k)', val: kpis.vipCustomers, icon: Crown },
          { label: 'Repeat Buyers', val: kpis.repeatBuyers, icon: Repeat },
          { label: 'Newsletter Subscribers', val: kpis.totalSubscribers, icon: Mail },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-xl p-4 border border-[#E6DAC8]">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{k.label}</span>
              <k.icon size={15} className="text-[#5A1019]" />
            </div>
            <div className="text-2xl font-bold text-[#2B1B17] mt-1.5">{k.val}</div>
          </div>
        ))}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setSubTab('customers')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
            subTab === 'customers' ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white border-[#E6DAC8]'
          }`}
        >
          Customer 360° ({customers.length})
        </button>
        <button
          onClick={() => setSubTab('subscribers')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
            subTab === 'subscribers' ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white border-[#E6DAC8]'
          }`}
        >
          Newsletter Subscribers ({subscribers.length})
        </button>
      </div>

      {subTab === 'customers' ? (
        <div className="space-y-4">
          <div className="bg-white p-3 rounded-xl border border-[#E6DAC8] flex items-center gap-2 max-w-md">
            <Search size={15} className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer by name, email, city..."
              className="w-full text-xs focus:outline-none"
            />
          </div>

          <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] border-b uppercase text-[10px] text-gray-600">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">City / Source</th>
                  <th className="p-3.5">Orders</th>
                  <th className="p-3.5">Total Spent</th>
                  <th className="p-3.5">Tier</th>
                  <th className="p-3.5 text-right">Engage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCustomers.map((c) => (
                  <tr key={c.email}>
                    <td className="p-3.5">
                      <div className="font-semibold text-[#2B1B17]">{c.fullName}</div>
                      <div className="text-[11px] text-gray-400">{c.email} {c.phone ? `• ${c.phone}` : ''}</div>
                    </td>
                    <td className="p-3.5">
                      <div>{c.city || '—'}</div>
                      <div className="text-[10px] text-gray-400">{c.source}</div>
                    </td>
                    <td className="p-3.5 font-semibold">{c.ordersCount}</td>
                    <td className="p-3.5 font-bold text-[#5A1019]">₹{(c.totalSpent || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          c.tier === 'VIP Patron'
                            ? 'bg-[#5A1019] text-[#DFC07B]'
                            : c.tier === 'Repeat Buyer'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {c.tier}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => sendWhatsAppFollowUp(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-[11px] font-semibold"
                      >
                        <MessageCircle size={12} /> WhatsApp
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] divide-y">
          {subscribers.map((s) => (
            <div key={s._id} className="px-5 py-3 flex items-center justify-between text-xs">
              <span className="font-medium">{s.email}</span>
              <span className="text-gray-400">{new Date(s.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
