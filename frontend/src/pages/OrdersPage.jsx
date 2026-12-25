import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, PackageCheck, CheckCircle2, Truck, Clock } from 'lucide-react';
import { api } from '../api/client';
import { useStore } from '../context/StoreContext';

const TRACKING_STAGES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

function OrderTrackingStepper({ order }) {
  if (order.status === 'Cancelled') {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-semibold">
        Order Cancelled {order.trackingNote ? `— ${order.trackingNote}` : ''}
      </div>
    );
  }
  const currentIdx = Math.max(0, TRACKING_STAGES.indexOf(order.status));

  return (
    <div className="pt-3 space-y-2">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-4 right-4 top-3.5 h-0.5 bg-gray-200 -z-0" />
        <div
          className="absolute left-4 top-3.5 h-0.5 bg-[#5A1019] transition-all -z-0"
          style={{ width: `${(currentIdx / (TRACKING_STAGES.length - 1)) * 92}%` }}
        />
        {TRACKING_STAGES.map((stage, i) => {
          const done = i <= currentIdx;
          return (
            <div key={stage} className="flex flex-col items-center z-10 bg-white px-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border ${
                  done ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white text-gray-400 border-gray-300'
                }`}
              >
                {done ? <CheckCircle2 size={14} /> : i + 1}
              </div>
              <span className={`text-[10px] mt-1 font-medium ${done ? 'text-[#5A1019]' : 'text-gray-400'}`}>
                {stage}
              </span>
            </div>
          );
        })}
      </div>
      {(order.trackingNumber || order.trackingNote) && (
        <div className="text-[11px] text-[#6E5A56] bg-[#FAF7F2] px-3 py-2 rounded-lg flex flex-wrap gap-4">
          {order.trackingNumber && <span>AWB / Tracking ID: <strong>{order.trackingNumber}</strong></span>}
          {order.trackingNote && <span>Update: <strong>{order.trackingNote}</strong></span>}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  const [searchParams] = useSearchParams();
  const { user, formatPrice, setAuthModalOpen } = useStore();
  const [orders, setOrders] = useState([]);
  const [trackCode, setTrackCode] = useState(searchParams.get('order') || '');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (user) {
      api.get('/orders/my').then((res) => setOrders(res.data || [])).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const initial = searchParams.get('order');
    if (initial) {
      api.get(`/orders/track/${encodeURIComponent(initial)}`)
        .then((res) => { setTrackedOrder(res.data); setTrackError(''); })
        .catch(() => setTrackError('Order not found'));
    }
  }, [searchParams]);

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setTrackError('');
    try {
      const res = await api.get(`/orders/track/${encodeURIComponent(trackCode.trim())}`);
      setTrackedOrder(res.data);
    } catch {
      setTrackedOrder(null);
      setTrackError('Order not found. Please check your Order Number (e.g. SNH-849201).');
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-8 py-12 space-y-10">
      {/* Public Order Tracker */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6DAC8] shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <Truck size={24} className="text-[#5A1019]" />
          <div>
            <h1 className="font-serif text-3xl text-[#5A1019]">Track Your Order</h1>
            <p className="text-xs text-gray-500">Enter your Order Number (e.g. SNH-849201) to see live delivery progress</p>
          </div>
        </div>

        <form onSubmit={handleTrackSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2 border rounded-lg px-3.5 py-2.5 bg-[#FAF7F2]">
            <Search size={16} className="text-gray-400" />
            <input
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Enter Order Number (e.g. SNH-849201)"
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#5A1019] text-white text-xs font-semibold">
            Track Order
          </button>
        </form>

        {trackError && <p className="text-xs text-red-600">{trackError}</p>}

        {trackedOrder && (
          <div className="border-t pt-5 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
              <div>
                <span className="font-bold text-sm text-[#5A1019]">{trackedOrder.orderNumber}</span>
                <span className="text-gray-500 ml-3">{trackedOrder.customerInfo?.fullName} • {trackedOrder.customerInfo?.city}</span>
              </div>
              <span className="font-bold">{formatPrice(trackedOrder.total)} ({trackedOrder.paymentMethod})</span>
            </div>
            <OrderTrackingStepper order={trackedOrder} />
          </div>
        )}
      </div>

      {/* Logged-in Customer Order History */}
      <div>
        <h2 className="font-serif text-3xl text-[#5A1019] mb-4">My Order History</h2>
        {!user ? (
          <div className="bg-white rounded-xl p-6 border border-[#E6DAC8] flex items-center justify-between">
            <span className="text-xs text-gray-600">Sign in to view all orders placed from your account.</span>
            <button onClick={() => setAuthModalOpen(true)} className="px-5 py-2 rounded-md bg-[#5A1019] text-white text-xs font-semibold">
              Sign In
            </button>
          </div>
        ) : orders.length === 0 ? (
          <p className="text-sm text-gray-500">You have not placed any orders yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div key={ord._id} className="bg-white rounded-xl p-5 border border-[#E6DAC8] space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                  <div>
                    <span className="font-semibold text-sm">{ord.orderNumber}</span>
                    <span className="text-xs text-gray-400 ml-3">{new Date(ord.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-gray-100 text-[11px] font-medium">{ord.paymentMethod}</span>
                    <span className="px-3 py-1 rounded-full bg-[#FAF1E4] text-[#5A1019] text-xs font-semibold">{ord.status}</span>
                  </div>
                </div>
                <div className="text-xs text-gray-600">
                  {ord.items.map((it, i) => (
                    <div key={i}>{it.name} × {it.quantity} — {formatPrice(it.price * it.quantity)}</div>
                  ))}
                </div>
                <div className="text-sm font-bold text-[#2B1B17]">Total: {formatPrice(ord.total)}</div>
                <OrderTrackingStepper order={ord} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
