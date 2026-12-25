import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Upload, Search, Trash2, Plus, Minus, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api, FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';
import { analyzeImageLocally } from '../pages/ImageSearchPage';

const COLOR_FAMILIES = [
  { name: 'Red', hex: '#B91C1C', label: 'Reds' },
  { name: 'Pink', hex: '#D9468F', label: 'Pinks' },
  { name: 'Purple', hex: '#6B21A8', label: 'Purples' },
  { name: 'Blue', hex: '#1D4ED8', label: 'Blues' },
  { name: 'Green', hex: '#15803D', label: 'Greens' },
  { name: 'Yellow', hex: '#EAB308', label: 'Yellows' },
  { name: 'Orange', hex: '#EA580C', label: 'Oranges' },
  { name: 'Gold', hex: '#C59B49', label: 'Golds' },
  { name: 'Beige', hex: '#D6C7B2', label: 'Neutrals' },
  { name: 'White', hex: '#F3F4F6', label: 'Whites' },
  { name: 'Black', hex: '#18181B', label: 'Blacks' },
];

const POPULAR_COLORS = [
  { name: 'Maroon', hex: '#6B121D', family: 'Red' },
  { name: 'Rani Pink', hex: '#C71860', family: 'Pink' },
  { name: 'Peacock Blue', hex: '#116380', family: 'Blue' },
  { name: 'Bottle Green', hex: '#1D4635', family: 'Green' },
  { name: 'Mustard Yellow', hex: '#D49A1A', family: 'Yellow' },
  { name: 'Royal Blue', hex: '#1D3E8A', family: 'Blue' },
  { name: 'Wine', hex: '#5A1922', family: 'Red' },
];

export function PromoPopupModal() {
  const navigate = useNavigate();
  const { promoOpen, setPromoOpen, banners } = useStore();
  const promo = banners.find((b) => b.section === 'promo_popup' && b.isActive);

  if (!promoOpen || !promo) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-[#3E0B12] border-2 border-[#C59B49] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl text-white">
        <button
          onClick={() => setPromoOpen(false)}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white text-[#2B1B17] flex items-center justify-center shadow hover:bg-[#FAF7F2]"
        >
          <X size={18} />
        </button>

        <div className="grid grid-cols-2 items-center bg-gradient-to-br from-[#5A1019] to-[#2B060B] p-5 gap-4">
          <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#C59B49]/40">
            <img
              src={resolveImageUrl(promo.imageUrl)}
              alt={promo.title}
              onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-center space-y-3">
            <div className="w-24 h-24 mx-auto rounded-full bg-[#5A1019] border-2 border-[#C59B49] flex flex-col items-center justify-center p-2 shadow-lg">
              <span className="text-[8px] tracking-widest text-[#DFC07B] uppercase">The Great</span>
              <span className="font-serif text-base leading-tight text-[#DFC07B] font-bold">Fairy Saree</span>
              <span className="text-[9px] tracking-widest uppercase">FEST</span>
            </div>

            <div className="bg-[#FAF7F2] text-[#2B1B17] rounded-lg p-2.5 grid grid-cols-2 gap-2 divide-x divide-[#C59B49]/40">
              <div>
                <div className="text-[9px] uppercase font-semibold">Buy 2 Get</div>
                <div className="font-serif text-xl font-bold text-[#5A1019]">10%</div>
                <div className="text-[8px]">OFF</div>
              </div>
              <div className="pl-2">
                <div className="text-[9px] uppercase font-semibold">Buy 3 Get</div>
                <div className="font-serif text-xl font-bold text-[#5A1019]">20%</div>
                <div className="text-[8px]">OFF</div>
              </div>
            </div>

            <div className="text-[10px] bg-[#2B060B]/80 border border-[#C59B49]/40 rounded py-1 px-2 text-[#DFC07B]">
              {promo.badgeText || '16TH DEC TO 31 DEC 2026'}
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#FAF7F2]">
          <button
            onClick={() => {
              setPromoOpen(false);
              navigate(promo.ctaLink || '/collections/fairy-saree-fest');
            }}
            className="w-full py-3 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
          >
            <span>{promo.ctaText || 'Shop the Fest Collection'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ColorSearchModal() {
  const navigate = useNavigate();
  const { colorModalOpen, setColorModalOpen } = useStore();
  const [stats, setStats] = useState({ total: 0, families: [] });
  const [filterText, setFilterText] = useState('');
  const [customHex, setCustomHex] = useState('#8e2434');

  useEffect(() => {
    if (colorModalOpen) {
      api.get('/products/color-stats').then((res) => setStats(res.data)).catch(() => {});
    }
  }, [colorModalOpen]);

  if (!colorModalOpen) return null;

  const getCount = (family) => {
    const found = stats.families.find((f) => f._id === family);
    return found ? found.count : 0;
  };

  const filteredFamilies = COLOR_FAMILIES.filter((c) =>
    c.name.toLowerCase().includes(filterText.toLowerCase())
  );

  const goColor = (params) => {
    setColorModalOpen(false);
    navigate(`/collections/all?${params}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="font-serif text-2xl text-[#2B1B17]">Color Search</h2>
            <p className="text-xs text-gray-500">Find sarees by your favorite colors — matched on the saree in each photo</p>
          </div>
          <button onClick={() => setColorModalOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          {/* Left Sidebar */}
          <div className="md:col-span-4 border-r p-4 space-y-3 bg-[#FAF7F2]/60">
            <div className="flex items-center gap-2 bg-white border rounded-lg px-3 py-2">
              <Search size={14} className="text-gray-400" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search colors..."
                className="text-xs w-full focus:outline-none"
              />
            </div>

            <button
              onClick={() => goColor('')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#5A1019]/10 text-[#5A1019] text-xs font-semibold"
            >
              <span>All Colors</span>
              <span>{stats.total}</span>
            </button>

            <div className="space-y-1">
              {filteredFamilies.map((c) => (
                <button
                  key={c.name}
                  onClick={() => goColor(`colorFamily=${encodeURIComponent(c.name)}`)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white text-xs transition"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded-full border border-gray-200" style={{ backgroundColor: c.hex }} />
                    <span>{c.name}</span>
                  </span>
                  <span className="text-gray-400">{getCount(c.name)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel */}
          <div className="md:col-span-8 p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-[#2B1B17] mb-3">Popular Colors</h3>
              <div className="flex flex-wrap gap-4">
                {POPULAR_COLORS.map((pc) => (
                  <button
                    key={pc.name}
                    onClick={() => goColor(`colorFamily=${encodeURIComponent(pc.family)}&hex=${encodeURIComponent(pc.hex)}`)}
                    className="flex flex-col items-center gap-1.5 group"
                  >
                    <span
                      className="w-12 h-12 rounded-full shadow-sm border-2 border-white group-hover:scale-110 transition"
                      style={{ backgroundColor: pc.hex }}
                    />
                    <span className="text-[11px] font-medium text-[#2B1B17]">{pc.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#2B1B17] mb-3">Shop by Color Families</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {COLOR_FAMILIES.slice(0, 9).map((cf) => (
                  <button
                    key={cf.name}
                    onClick={() => goColor(`colorFamily=${encodeURIComponent(cf.name)}`)}
                    className="relative h-20 rounded-xl p-3 text-left text-white overflow-hidden shadow-sm hover:opacity-95 transition flex flex-col justify-end"
                    style={{
                      background: `linear-gradient(135deg, ${cf.hex} 0%, #2B1B17 120%)`,
                    }}
                  >
                    <div className="text-xs font-semibold">{cf.label}</div>
                    <div className="text-[10px] opacity-80">{getCount(cf.name)} Items</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Hex Picker */}
            <div className="bg-[#FAF7F2] border border-[#E6DAC8] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[#2B1B17]">Can&apos;t find your color?</div>
                <div className="text-[11px] text-gray-500">Pick any shade — we match it against the sarees themselves</div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customHex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  className="w-9 h-9 rounded-full cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={customHex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  className="w-24 text-xs border rounded-md px-2.5 py-2 bg-white font-mono"
                />
                <button
                  onClick={() => goColor(`hex=${encodeURIComponent(customHex)}`)}
                  className="px-4 py-2 rounded-md bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-semibold"
                >
                  Find sarees
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ImageSearchModal() {
  const navigate = useNavigate();
  const { imageSearchOpen, setImageSearchOpen } = useStore();
  const [preview, setPreview] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  if (!imageSearchOpen) return null;

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      setPreview(dataUrl);
      const res = await analyzeImageLocally(dataUrl, file.name);
      setAnalysis(res);
      sessionStorage.setItem('snh_visual_search', JSON.stringify(res));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#2B1B17]">Search by Image</h2>
            <p className="text-xs text-gray-500">Analyzed locally in your browser (never stored on cloud) — matches colour &amp; material</p>
          </div>
          <button onClick={() => setImageSearchOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <label className="border-2 border-dashed border-[#C59B49] bg-[#FAF7F2] rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-[#F4ECE1] transition">
          {preview ? (
            <img src={preview} alt="Uploaded preview" className="max-h-48 rounded-lg object-contain mb-3" />
          ) : (
            <Upload size={34} className="text-[#5A1019] mb-2" />
          )}
          <span className="text-sm font-semibold text-[#5A1019]">
            {preview ? 'Change Image' : 'Click to upload saree photo'}
          </span>
          <span className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP supported</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>

        {analysis && (
          <div className="flex items-center justify-between bg-[#FAF7F2] px-4 py-3 rounded-lg border">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="w-6 h-6 rounded-full border" style={{ backgroundColor: analysis.hex }} />
              <span>
                Shade: <strong>{analysis.colorFamily}</strong>
                {analysis.detectedWeave ? ` • ${analysis.detectedWeave}` : ''}
              </span>
            </div>
            <button
              onClick={() => {
                setImageSearchOpen(false);
                navigate('/image-search');
              }}
              className="px-4 py-2 rounded-md bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Sparkles size={14} /> View Visual Results
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginUser } = useStore();
  const [mode, setMode] = useState('register'); // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    dob: '',
    agree: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'register' && form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const res = await api.post(endpoint, form);
      loginUser(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 relative">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        {/* Left Model Photo */}
        <div className="hidden md:block md:col-span-5 bg-[#5A1019]">
          <img
            src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"
            alt="Snehalayaa Silks"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Form */}
        <div className="md:col-span-7 p-6 md:p-8">
          <h2 className="font-serif text-3xl text-center text-[#5A1019]">
            {mode === 'register' ? 'Create an Account' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-center text-gray-500 mt-1 mb-5">
            Join Snehalayaa and start your elegant journey
          </p>

          {error && (
            <div className="mb-4 text-xs bg-red-50 text-red-700 border border-red-200 px-3 py-2 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-gray-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full mt-1 border rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#5A1019]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-gray-700">Mobile Number</label>
                  <input
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="Enter mobile number"
                    className="w-full mt-1 border rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#5A1019]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-medium text-gray-700">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email address"
                className="w-full mt-1 border rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#5A1019]"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                  className="w-full border rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#5A1019]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-2.5 top-2 text-gray-400"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="text-[11px] font-medium text-gray-700">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Confirm your password"
                  className="w-full mt-1 border rounded-md px-3 py-2 text-xs focus:outline-none focus:border-[#5A1019]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-md bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-semibold transition"
            >
              {loading ? 'Please wait...' : mode === 'register' ? 'Create Account  ›' : 'Sign In  ›'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-4">
            {mode === 'register' ? 'Already have an account? ' : "Don't have an account? "}
            <button
              type="button"
              onClick={() => setMode(mode === 'register' ? 'login' : 'register')}
              className="text-[#5A1019] font-semibold underline"
            >
              {mode === 'register' ? 'Login' : 'Create Account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartSummary,
    formatPrice,
    getEffectivePrice,
  } = useStore();

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-serif text-xl tracking-wider text-[#5A1019] font-semibold">MY CART</h2>
          <button onClick={() => setCartOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <p className="text-sm text-gray-500 mb-3">Your cart is empty.</p>
            <button
              onClick={() => {
                setCartOpen(false);
                navigate('/collections/all');
              }}
              className="text-xs font-semibold text-[#5A1019] hover:underline"
            >
              Browse products →
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y px-6">
              {cart.map((item) => (
                <div key={item._id} className="py-4 flex gap-3">
                  <img
                    src={resolveImageUrl(item.images?.[0])}
                    alt={item.name}
                    onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                    className="w-16 h-20 object-cover rounded-md bg-[#FAF7F2]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#2B1B17] line-clamp-2">{item.name}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">{item.weave}</div>
                    <div className="text-xs font-bold text-[#5A1019] mt-1">
                      {formatPrice(getEffectivePrice(item))}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border rounded">
                        <button
                          onClick={() => updateCartQty(item._id, item.quantity - 1)}
                          className="px-2 py-1 hover:bg-gray-100"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(item._id, item.quantity + 1)}
                          className="px-2 py-1 hover:bg-gray-100"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item._id)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t p-6 bg-[#FAF7F2] space-y-2.5">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(cartSummary.subtotal)}</span>
              </div>
              {cartSummary.festDiscount > 0 && (
                <div className="flex justify-between text-xs text-emerald-700 font-medium">
                  <span>{cartSummary.festTier}</span>
                  <span>-{formatPrice(cartSummary.festDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#2B1B17] pt-2 border-t">
                <span>Total</span>
                <span>{formatPrice(cartSummary.total)}</span>
              </div>
              <button
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="w-full py-3 mt-2 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-sm font-semibold transition"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
