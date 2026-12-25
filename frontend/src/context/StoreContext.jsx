import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const StoreContext = createContext();

const CURRENCY_RATES = {
  INR: { symbol: '₹', rate: 1, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 0.012, label: 'USD ($)' },
  GBP: { symbol: '£', rate: 0.0095, label: 'GBP (£)' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR (€)' },
};

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('snh_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [siteConfig, setSiteConfig] = useState({
    defaultProductCardStyle: 'classic',
    categoryStripStyle: 'pop_out',
  });
  const [notifications, setNotifications] = useState([]);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('snh_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('snh_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [currency, setCurrency] = useState('INR');

  // Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [imageSearchOpen, setImageSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('snh_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('snh_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [catRes, banRes, newRes, cfgRes] = await Promise.all([
          api.get('/categories'),
          api.get('/banners'),
          api.get('/products?isNewArrival=true&limit=8'),
          api.get('/config').catch(() => ({ data: null })),
        ]);
        setCategories(catRes.data || []);
        setBanners(banRes.data || []);
        if (cfgRes?.data) setSiteConfig(cfgRes.data);
        setNotifications(
          (newRes.data?.products || []).map((p) => ({
            id: p._id,
            title: p.name,
            slug: p.slug,
            price: p.price,
            image: p.images?.[0],
            time: 'New Arrival',
          }))
        );
        const hasSeenPromo = sessionStorage.getItem('snh_promo_seen');
        const promoBanner = (banRes.data || []).find((b) => b.section === 'promo_popup' && b.isActive);
        if (!hasSeenPromo && promoBanner) {
          setTimeout(() => setPromoOpen(true), 800);
          sessionStorage.setItem('snh_promo_seen', '1');
        }
      } catch (err) {
        console.error('Failed loading initial store data', err);
      }
    };
    loadInitial();

    const syncConfig = () => {
      api.get('/config').then((r) => { if (r.data) setSiteConfig(r.data); }).catch(() => {});
    };
    window.addEventListener('focus', syncConfig);
    return () => window.removeEventListener('focus', syncConfig);
  }, []);

  const formatPrice = (inrAmount) => {
    const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
    const converted = Math.round((Number(inrAmount) || 0) * cfg.rate);
    return `${cfg.symbol}${converted.toLocaleString('en-IN')}`;
  };

  const getEffectivePrice = (product) => {
    if (!product) return 0;
    return product.discountPercent > 0
      ? Math.round(product.price * (1 - product.discountPercent / 100))
      : product.price;
  };

  const addToCart = (product, qty = 1, openDrawer = true) => {
    setCart((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i._id === product._id ? { ...i, quantity: Math.min(product.stock || 99, i.quantity + qty) } : i
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
    if (openDrawer) setCartOpen(true);
  };

  const updateCartQty = (id, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i._id !== id));
    } else {
      setCart((prev) => prev.map((i) => (i._id === id ? { ...i, quantity: qty } : i)));
    }
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i._id !== id));
  const clearCart = () => setCart([]);

  // Calculate Fairy Saree Fest discount (Buy 2 -> 10% off, Buy 3+ -> 20% off on eligible)
  const cartSummary = (() => {
    let subtotal = 0;
    let festQty = 0;
    let festSubtotal = 0;
    let totalCount = 0;
    for (const item of cart) {
      const unit = getEffectivePrice(item);
      subtotal += unit * item.quantity;
      totalCount += item.quantity;
      if (item.isFestEligible) {
        festQty += item.quantity;
        festSubtotal += unit * item.quantity;
      }
    }
    let festDiscount = 0;
    let festTier = null;
    if (festQty >= 3) {
      festDiscount = Math.round(festSubtotal * 0.2);
      festTier = '20% Fest Bundle Applied';
    } else if (festQty === 2) {
      festDiscount = Math.round(festSubtotal * 0.1);
      festTier = '10% Fest Bundle Applied';
    }
    return {
      subtotal,
      festDiscount,
      festTier,
      total: Math.max(0, subtotal - festDiscount),
      totalCount,
    };
  })();

  const toggleWishlist = async (product) => {
    const exists = wishlist.some((w) => w._id === product._id);
    if (exists) {
      setWishlist((prev) => prev.filter((w) => w._id !== product._id));
    } else {
      setWishlist((prev) => [product, ...prev]);
    }
    if (user) {
      try {
        await api.post(`/auth/wishlist/${product._id}`);
      } catch {
        // ignore if token expired
      }
    }
  };

  const isWishlisted = (id) => wishlist.some((w) => w._id === id);

  const loginUser = (userData) => {
    localStorage.setItem('snh_token', userData.token);
    localStorage.setItem('snh_user', JSON.stringify(userData));
    setUser(userData);
    setAuthModalOpen(false);
  };

  const logoutUser = () => {
    localStorage.removeItem('snh_token');
    localStorage.removeItem('snh_user');
    setUser(null);
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        loginUser,
        logoutUser,
        categories,
        banners,
        siteConfig,
        notifications,
        setNotifications,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartSummary,
        wishlist,
        toggleWishlist,
        isWishlisted,
        currency,
        setCurrency,
        CURRENCY_RATES,
        formatPrice,
        getEffectivePrice,
        authModalOpen,
        setAuthModalOpen,
        colorModalOpen,
        setColorModalOpen,
        imageSearchOpen,
        setImageSearchOpen,
        cartOpen,
        setCartOpen,
        promoOpen,
        setPromoOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
