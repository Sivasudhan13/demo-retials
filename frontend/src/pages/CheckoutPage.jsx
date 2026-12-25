import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Truck, ShieldCheck, Lock, UserCheck, X } from 'lucide-react';
import { api, FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function CheckoutPage() {
  const { user, loginUser, cart, cartSummary, clearCart, formatPrice, getEffectivePrice } = useStore();

  const [accountMode, setAccountMode] = useState('register'); // 'register' | 'login'
  const [loginCreds, setLoginCreds] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.mobile || '',
    password: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'Online Payment', // ONLY 'Online Payment' | 'Cash on Delivery'
  });

  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [gatewayTab, setGatewayTab] = useState('UPI');
  const [orderDone, setOrderDone] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.mobile || '',
      }));
    }
  }, [user]);

  const handleInlineLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api.post('/auth/login', loginCreds);
      loginUser(res.data);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Invalid email or password');
    }
  };

  const ensureAccountIfNeeded = async () => {
    if (user) return user._id;
    // Register a new customer account automatically with their checkout email & password
    const res = await api.post('/auth/register', {
      fullName: form.fullName,
      email: form.email,
      mobile: form.phone,
      password: form.password,
    });
    loginUser(res.data);
    return res.data._id;
  };

  const submitFinalOrder = async (activeUserId, payStatus) => {
    setLoading(true);
    try {
      const payload = {
        userId: activeUserId || user?._id || null,
        customerInfo: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
        paymentMethod: form.paymentMethod,
        paymentStatus: payStatus,
        items: cart.map((c) => ({ productId: c._id, quantity: c.quantity })),
      };
      const res = await api.post('/orders', payload);
      setOrderDone(res.data);
      setGatewayOpen(false);
      clearCart();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setAuthError('');

    if (!user && accountMode === 'login') {
      return setAuthError('Please sign in with your existing account first, or switch to Create Account.');
    }

    if (!user && (!form.password || form.password.length < 6)) {
      return setAuthError('Please enter a password (minimum 6 characters) to create your account.');
    }

    try {
      const uid = await ensureAccountIfNeeded();
      if (form.paymentMethod === 'Online Payment') {
        // Next stage: Show Demo Payment Gateway
        setGatewayOpen(true);
      } else {
        // Cash on Delivery: Place order directly
        await submitFinalOrder(uid, 'COD');
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Could not verify/create customer account');
    }
  };

  if (orderDone) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-4">
        <CheckCircle2 size={54} className="text-emerald-600 mx-auto" />
        <h1 className="font-serif text-4xl text-[#5A1019]">Order Confirmed!</h1>
        <p className="text-sm text-[#6E5A56]">
          Thank you for shopping with Snehalayaa Silks. Your order number is{' '}
          <strong className="text-[#2B1B17]">{orderDone.orderNumber}</strong>.
        </p>
        <div className="bg-white rounded-xl p-5 border border-[#E6DAC8] text-left text-xs space-y-2">
          <div className="flex justify-between"><span>Total Amount:</span><strong>{formatPrice(orderDone.total)}</strong></div>
          <div className="flex justify-between"><span>Payment Method:</span><strong>{orderDone.paymentMethod}</strong></div>
          <div className="flex justify-between"><span>Payment Status:</span><strong className="text-emerald-700">{orderDone.paymentStatus}</strong></div>
          <div className="flex justify-between"><span>Order Status:</span><strong>{orderDone.status}</strong></div>
        </div>
        <div className="flex justify-center gap-3 pt-2">
          <Link to={`/track-order?order=${orderDone.orderNumber}`} className="px-6 py-3 rounded-md bg-[#5A1019] text-white text-xs font-semibold">
            Track Order
          </Link>
          <Link to="/collections/all" className="px-6 py-3 rounded-md border border-[#5A1019] text-[#5A1019] text-xs font-semibold">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-serif text-4xl text-[#5A1019] mb-6">Checkout</h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border">
          <p className="text-sm text-gray-500">Your cart is empty.</p>
          <Link to="/collections/all" className="inline-block mt-4 px-6 py-2.5 rounded-md bg-[#5A1019] text-white text-xs font-semibold">
            Explore Sarees
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Account Check */}
            <div className="bg-white rounded-2xl p-6 border border-[#E6DAC8] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#2B1B17]">1. Customer Account</h2>
                {user && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                    <UserCheck size={14} /> Signed in as {user.fullName}
                  </span>
                )}
              </div>

              {user ? (
                <div className="text-xs text-[#6E5A56] bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E6DAC8]">
                  Continuing with your account: <strong>{user.email}</strong>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex gap-2 border-b pb-3">
                    <button
                      type="button"
                      onClick={() => { setAccountMode('register'); setAuthError(''); }}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                        accountMode === 'register' ? 'bg-[#5A1019] text-white' : 'bg-[#FAF7F2] text-[#2B1B17]'
                      }`}
                    >
                      New Customer (Create Account)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAccountMode('login'); setAuthError(''); }}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                        accountMode === 'login' ? 'bg-[#5A1019] text-white' : 'bg-[#FAF7F2] text-[#2B1B17]'
                      }`}
                    >
                      Already Have Account? Sign In
                    </button>
                  </div>

                  {authError && (
                    <div className="text-xs bg-red-50 text-red-700 border border-red-200 px-3 py-2 rounded-lg">
                      {authError}
                    </div>
                  )}

                  {accountMode === 'login' && (
                    <form onSubmit={handleInlineLogin} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <div>
                        <label className="text-[11px] font-medium text-gray-600">Email</label>
                        <input
                          type="email"
                          required
                          value={loginCreds.email}
                          onChange={(e) => setLoginCreds({ ...loginCreds, email: e.target.value })}
                          placeholder="your@email.com"
                          className="w-full mt-1 border rounded-lg px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-gray-600">Password</label>
                        <input
                          type="password"
                          required
                          value={loginCreds.password}
                          onChange={(e) => setLoginCreds({ ...loginCreds, password: e.target.value })}
                          placeholder="Password"
                          className="w-full mt-1 border rounded-lg px-3 py-2 text-xs"
                        />
                      </div>
                      <button type="submit" className="py-2 px-4 rounded-lg bg-[#5A1019] text-white text-xs font-semibold">
                        Sign In &amp; Continue
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Step 2: Shipping & Payment Option */}
            <form id="checkout-form" onSubmit={handleContinueCheckout} className="bg-white rounded-2xl p-6 border border-[#E6DAC8] space-y-4">
              <h2 className="font-serif text-2xl text-[#2B1B17]">2. Shipping Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
                <input required type="email" placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
                <input required placeholder="Phone / WhatsApp Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
                {!user && accountMode === 'register' ? (
                  <input required type="password" placeholder="Create Password (min 6 chars) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
                ) : (
                  <input required placeholder="Pincode *" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
                )}
              </div>
              {!user && accountMode === 'register' && (
                <input required placeholder="Pincode *" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="w-full sm:w-1/2 border rounded-lg px-3.5 py-2.5 text-sm" />
              )}
              <input required placeholder="Full Street Address *" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border rounded-lg px-3.5 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
                <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="border rounded-lg px-3.5 py-2.5 text-sm" />
              </div>

              <h3 className="font-serif text-2xl text-[#2B1B17] pt-3">3. Select Payment Option</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'Online Payment' })}
                  className={`p-4 rounded-xl border text-left flex items-start gap-3 transition ${
                    form.paymentMethod === 'Online Payment'
                      ? 'bg-[#FAF1E4] border-[#5A1019] ring-1 ring-[#5A1019]'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <CreditCard size={20} className="text-[#5A1019] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-[#2B1B17]">Online Payment</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">UPI, Debit/Credit Card, NetBanking</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'Cash on Delivery' })}
                  className={`p-4 rounded-xl border text-left flex items-start gap-3 transition ${
                    form.paymentMethod === 'Cash on Delivery'
                      ? 'bg-[#FAF1E4] border-[#5A1019] ring-1 ring-[#5A1019]'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Truck size={20} className="text-[#5A1019] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-[#2B1B17]">Cash on Delivery</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">Pay in cash when your saree arrives</div>
                  </div>
                </button>
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#E6DAC8] space-y-4 h-fit sticky top-28">
            <h2 className="font-serif text-2xl text-[#2B1B17]">Order Summary</h2>
            <div className="divide-y max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div key={item._id} className="py-3 flex gap-3 items-center">
                  <img
                    src={resolveImageUrl(item.images?.[0])}
                    alt={item.name}
                    onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                    className="w-12 h-14 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{item.name}</div>
                    <div className="text-[11px] text-gray-500">Qty: {item.quantity}</div>
                  </div>
                  <div className="text-xs font-semibold">{formatPrice(getEffectivePrice(item) * item.quantity)}</div>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-2 text-xs">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartSummary.subtotal)}</span></div>
              {cartSummary.festDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{cartSummary.festTier}</span>
                  <span>-{formatPrice(cartSummary.festDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold pt-2 border-t">
                <span>Total</span>
                <span>{formatPrice(cartSummary.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={loading}
              className="w-full py-3.5 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-sm font-semibold transition"
            >
              {loading
                ? 'Processing...'
                : form.paymentMethod === 'Online Payment'
                ? 'Proceed to Payment Gateway →'
                : 'Place Cash on Delivery Order'}
            </button>
          </div>
        </div>
      )}

      {/* Demo Payment Gateway Modal (Next Stage for Online Payment) */}
      {gatewayOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#5A1019] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={22} className="text-[#DFC07B]" />
                <div>
                  <div className="font-serif text-xl font-semibold">Snehalayaa Secure Pay</div>
                  <div className="text-[10px] text-[#DFC07B] uppercase tracking-wider">Demo Payment Gateway</div>
                </div>
              </div>
              <button onClick={() => setGatewayOpen(false)} className="text-white/80 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-[#FAF7F2] border border-[#E6DAC8] rounded-xl p-4 flex items-center justify-between">
                <span className="text-xs text-gray-600">Payable Amount</span>
                <span className="text-2xl font-bold text-[#5A1019]">{formatPrice(cartSummary.total)}</span>
              </div>

              <div className="flex gap-2">
                {['UPI', 'Card', 'NetBanking'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setGatewayTab(t)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                      gatewayTab === t ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white text-gray-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {gatewayTab === 'UPI' && (
                <div className="space-y-2 text-xs">
                  <label className="font-semibold block">Enter UPI ID (Demo)</label>
                  <input defaultValue="customer@okicici" className="w-full border rounded-lg px-3 py-2.5" />
                </div>
              )}
              {gatewayTab === 'Card' && (
                <div className="space-y-2 text-xs">
                  <input defaultValue="4242 •••• •••• 4242" className="w-full border rounded-lg px-3 py-2.5" />
                  <div className="grid grid-cols-2 gap-2">
                    <input defaultValue="12/28" className="border rounded-lg px-3 py-2.5" />
                    <input defaultValue="123" className="border rounded-lg px-3 py-2.5" />
                  </div>
                </div>
              )}
              {gatewayTab === 'NetBanking' && (
                <select className="w-full border rounded-lg px-3 py-2.5 text-xs bg-white">
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                </select>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={() => submitFinalOrder(user?._id, 'Paid')}
                className="w-full py-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <Lock size={15} />
                {loading ? 'Confirming Payment...' : `Pay ${formatPrice(cartSummary.total)} Now (Demo)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
