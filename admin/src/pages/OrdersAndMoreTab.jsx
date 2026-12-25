import { useEffect, useState } from 'react';
import { MessageCircle, Copy, Check, X, Star, Trash2 } from 'lucide-react';
import { api, resolveImageUrl } from '../api/client';

const STOREFRONT_URL = import.meta.env.VITE_STOREFRONT_URL || 'http://localhost:5173';

export function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [billOrder, setBillOrder] = useState(null);
  const [trackOrderModal, setTrackOrderModal] = useState(null);
  const [trackForm, setTrackForm] = useState({ status: 'Pending', trackingNumber: '', trackingNote: '' });
  const [copied, setCopied] = useState(false);

  const load = () => api.get('/orders').then((res) => setOrders(res.data || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, payload) => {
    await api.put(`/orders/${id}/status`, payload);
    load();
  };

  const buildFeedbackLink = (order) => `${STOREFRONT_URL}/feedback/${order.feedbackToken || order._id}`;

  const buildWhatsAppMessage = (order) => {
    const itemsText = (order.items || [])
      .map((it, idx) => `${idx + 1}. ${it.name} (Qty: ${it.quantity}) - ₹${(it.price * it.quantity).toLocaleString('en-IN')}`)
      .join('\n');

    return [
      `*SNEHALAYAA SILKS — ORDER BILL*`,
      `Order No: *${order.orderNumber}*`,
      `Customer: ${order.customerInfo?.fullName}`,
      ``,
      `*Purchased Items:*`,
      itemsText,
      ``,
      `Subtotal: ₹${(order.subtotal || 0).toLocaleString('en-IN')}`,
      order.festDiscount > 0 ? `Fest Discount: -₹${order.festDiscount.toLocaleString('en-IN')}` : null,
      `*Total Paid: ₹${(order.total || 0).toLocaleString('en-IN')}* (${order.paymentMethod})`,
      ``,
      `We would love to see you draped in our saree!`,
      `Please share your rating & upload a photo wearing your saree here:`,
      buildFeedbackLink(order),
    ]
      .filter((line) => line !== null)
      .join('\n');
  };

  const openWhatsApp = (order) => {
    const rawPhone = (order.customerInfo?.phone || '').replace(/[^0-9]/g, '');
    const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    const msg = encodeURIComponent(buildWhatsAppMessage(order));
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const copyLink = (order) => {
    navigator.clipboard?.writeText(buildFeedbackLink(order));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl text-[#5A1019]">Customer Orders &amp; WhatsApp Bill</h1>
        <p className="text-xs text-gray-500">Track orders, send bill + feedback photo link on WhatsApp, and update fulfillment status</p>
      </div>
      <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F2] border-b uppercase text-[10px] text-gray-600">
            <tr>
              <th className="p-3.5">Order #</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Items</th>
              <th className="p-3.5">Total</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">WhatsApp Bill &amp; Feedback</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="p-3.5 font-semibold text-[#5A1019]">{o.orderNumber}</td>
                <td className="p-3.5">
                  <div className="font-medium">{o.customerInfo?.fullName}</div>
                  <div className="text-[11px] text-gray-400">{o.customerInfo?.city} • {o.customerInfo?.phone}</div>
                </td>
                <td className="p-3.5">{o.items?.length} item(s)</td>
                <td className="p-3.5 font-bold">
                  ₹{o.total?.toLocaleString('en-IN')}
                  {o.festDiscount > 0 && <div className="text-[10px] text-emerald-700 font-normal">Fest -₹{o.festDiscount}</div>}
                </td>
                <td className="p-3.5">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o._id, { status: e.target.value })}
                    className="border rounded-lg px-2.5 py-1.5 bg-white font-semibold"
                  >
                    {['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => {
                      setTrackOrderModal(o);
                      setTrackForm({
                        status: o.status,
                        trackingNumber: o.trackingNumber || '',
                        trackingNote: o.trackingNote || '',
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C59B49] text-[#5A1019] text-[11px] font-semibold"
                  >
                    Tracking
                  </button>
                  <button
                    onClick={() => setBillOrder(o)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-[11px] font-semibold shadow-xs"
                  >
                    <MessageCircle size={13} /> Send Bill + Link
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* WhatsApp Bill + Feedback Link Modal */}
      {billOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-2xl text-[#5A1019]">WhatsApp Bill &amp; Feedback Link</h2>
              <button onClick={() => setBillOrder(null)}><X size={18} /></button>
            </div>

            <div className="bg-[#FAF7F2] border border-[#E6DAC8] rounded-xl p-4 whitespace-pre-wrap font-sans text-xs text-[#2B1B17] leading-relaxed">
              {buildWhatsAppMessage(billOrder)}
            </div>

            <div className="flex items-center gap-2 bg-gray-50 border rounded-lg px-3 py-2">
              <input
                readOnly
                value={buildFeedbackLink(billOrder)}
                className="flex-1 bg-transparent text-[11px] font-mono text-gray-700 focus:outline-none"
              />
              <button
                onClick={() => copyLink(billOrder)}
                className="px-2.5 py-1 rounded bg-white border text-[11px] font-semibold flex items-center gap-1"
              >
                {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setBillOrder(null)} className="px-4 py-2 rounded-lg border">Close</button>
              <button
                onClick={() => openWhatsApp(billOrder)}
                className="px-5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold flex items-center gap-1.5"
              >
                <MessageCircle size={14} /> Forward on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Tracking Update Modal */}
      {trackOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-2xl text-[#5A1019]">Order Tracking — {trackOrderModal.orderNumber}</h2>
              <button onClick={() => setTrackOrderModal(null)}><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="font-semibold">Stage / Status</label>
                <select
                  value={trackForm.status}
                  onChange={(e) => setTrackForm({ ...trackForm, status: e.target.value })}
                  className="w-full mt-1 border rounded-lg px-3 py-2 bg-white"
                >
                  {['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold">Courier / AWB Tracking Number</label>
                <input
                  value={trackForm.trackingNumber}
                  onChange={(e) => setTrackForm({ ...trackForm, trackingNumber: e.target.value })}
                  placeholder="e.g. BLUEDART-8841290"
                  className="w-full mt-1 border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="font-semibold">Tracking Update Note</label>
                <input
                  value={trackForm.trackingNote}
                  onChange={(e) => setTrackForm({ ...trackForm, trackingNote: e.target.value })}
                  placeholder="e.g. Dispatched from Chennai Hub"
                  className="w-full mt-1 border rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button onClick={() => setTrackOrderModal(null)} className="px-4 py-2 rounded-lg border">Cancel</button>
              <button
                onClick={async () => {
                  await updateStatus(trackOrderModal._id, trackForm);
                  setTrackOrderModal(null);
                }}
                className="px-5 py-2 rounded-lg bg-[#5A1019] text-white font-semibold"
              >
                Save Tracking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppointmentsTab() {
  const [list, setList] = useState([]);
  const load = () => api.get('/appointments').then((res) => setList(res.data || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/appointments/${id}`, { status });
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl text-[#5A1019]">Virtual &amp; In-Store Stylist Bookings</h1>
        <p className="text-xs text-gray-500">Manage customer video shopping appointments</p>
      </div>
      <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F2] border-b uppercase text-[10px] text-gray-600">
            <tr>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5">Date &amp; Slot</th>
              <th className="p-3.5">Stylist</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {list.map((a) => (
              <tr key={a._id}>
                <td className="p-3.5">
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-[11px] text-gray-400">{a.phone}</div>
                </td>
                <td className="p-3.5">{a.appointmentType}</td>
                <td className="p-3.5 font-medium">{a.date} • {a.timeSlot}</td>
                <td className="p-3.5">{a.stylist}</td>
                <td className="p-3.5">
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a._id, e.target.value)}
                    className="border rounded-lg px-2.5 py-1.5 bg-white font-semibold"
                  >
                    {['Scheduled', 'Completed', 'Cancelled'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReviewsTab() {
  const [reviews, setReviews] = useState([]);
  const load = () => api.get('/reviews').then((res) => setReviews(res.data || []));
  useEffect(() => { load(); }, []);

  const toggleApproval = async (r) => {
    await api.put(`/reviews/${r._id}`, { isApproved: !r.isApproved });
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this review?')) return;
    await api.delete(`/reviews/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl text-[#5A1019]">Customer Feedback &amp; Saree Photos</h1>
        <p className="text-xs text-gray-500">
          Reviews with <strong>4.5★ or higher</strong> are automatically featured on the Home Page bottom Reviews section
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {reviews.map((r) => (
          <div key={r._id} className="bg-white rounded-2xl overflow-hidden border border-[#E6DAC8] flex flex-col">
            {r.photoUrl && (
              <div className="h-44 bg-[#FAF7F2] relative">
                <img src={resolveImageUrl(r.photoUrl)} alt={r.customerName} className="w-full h-full object-cover" />
                {r.rating >= 4.5 && (
                  <span className="absolute top-2.5 left-2.5 bg-[#5A1019] text-[#DFC07B] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    Featured on Home (≥4.5★)
                  </span>
                )}
              </div>
            )}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-xs">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#2B1B17]">{r.customerName} {r.city ? `(${r.city})` : ''}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#5A1019]">
                    <Star size={12} className="text-[#C59B49]" fill="#C59B49" /> {r.rating}
                  </span>
                </div>
                <div className="text-[11px] text-[#9E782D]">{r.product?.name}</div>
                <p className="text-gray-600 leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <button
                  onClick={() => toggleApproval(r)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                    r.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {r.isApproved ? 'Approved' : 'Hidden'}
                </button>
                <button onClick={() => remove(r._id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
