import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Image as ImageIcon,
  MapPin,
  Bell,
  User,
  Heart,
  ShoppingBag,
  ChevronDown,
  X,
  Menu,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { resolveImageUrl } from '../api/client';

export default function Navbar() {
  const navigate = useNavigate();
  const {
    user,
    logoutUser,
    categories,
    banners,
    notifications,
    setNotifications,
    cartSummary,
    wishlist,
    currency,
    setCurrency,
    CURRENCY_RATES,
    formatPrice,
    setAuthModalOpen,
    setColorModalOpen,
    setImageSearchOpen,
    setCartOpen,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredCat, setHoveredCat] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const announcement = banners.find((b) => b.section === 'announcement' && b.isActive);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/collections/all?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Announcement Marquee */}
      <div className="bg-[#420A11] text-[#FAF7F2] text-xs py-1.5 overflow-hidden border-b border-[#C59B49]/30">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
          {[1, 2, 3, 4].map((idx) => (
            <Link
              key={idx}
              to={announcement?.ctaLink || '/collections/fairy-saree-fest'}
              className="flex items-center gap-4 hover:text-[#DFC07B] transition"
            >
              <span className="px-2.5 py-0.5 rounded-full bg-[#6B121D] border border-[#C59B49]/40 text-[#DFC07B] font-medium">
                {announcement?.title || 'The Great Fairy Saree Fest'}
              </span>
              <span>2 Sarees – <strong>10% Discount</strong></span>
              <span className="text-[#C59B49]">◆</span>
              <span>3 Sarees Onwards – <strong>20% Discount</strong></span>
              <span className="text-[#C59B49]">◆</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#6B121D] border border-[#C59B49]/40">
                Only on Fancy Sarees
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Maroon Header */}
      <div className="bg-[#5A1019] text-white">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-[72px] flex items-center justify-between gap-3 lg:gap-5">
          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <svg viewBox="0 0 40 40" className="w-9 h-9 text-[#DFC07B]" fill="none" stroke="currentColor" strokeWidth="1.4">
              <circle cx="20" cy="20" r="17" />
              <polygon points="20,5 33,27 7,27" />
              <polygon points="20,35 33,13 7,13" />
              <circle cx="20" cy="20" r="5" />
            </svg>
            <div className="leading-none">
              <div className="font-serif text-xl lg:text-2xl tracking-[0.14em] font-semibold">DEMO</div>
              <div className="text-[9px] tracking-[0.35em] text-[#DFC07B] text-center mt-0.5">SILKS</div>
            </div>
          </Link>

          {/* Currency Selector */}
          <div className="hidden sm:flex items-center relative">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="appearance-none bg-[#7A1A26] border border-[#C59B49]/50 text-white text-xs font-medium rounded-md pl-3 pr-7 py-2 cursor-pointer focus:outline-none"
            >
              {Object.entries(CURRENCY_RATES).map(([code, cfg]) => (
                <option key={code} value={code} className="bg-[#5A1019] text-white">
                  {cfg.label}
                </option>
              ))}
            </select>
            <ChevronDown size={13} className="absolute right-2 pointer-events-none text-[#DFC07B]" />
          </div>

          {/* Search Bar with Image Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl bg-white rounded-md overflow-hidden items-center h-10 shadow-inner"
          >
            <button type="submit" className="pl-3.5 pr-2 text-gray-500 hover:text-[#5A1019]">
              <Search size={17} />
            </button>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for sarees, collections and more"
              className="flex-1 text-sm text-[#2B1B17] placeholder:text-gray-400 focus:outline-none pr-2"
            />
            <button
              type="button"
              onClick={() => setImageSearchOpen(true)}
              className="h-full px-3.5 border-l border-gray-200 flex items-center gap-1.5 text-xs font-medium text-[#5A1019] hover:bg-[#FAF7F2] transition shrink-0"
            >
              <ImageIcon size={15} />
              <span>Image Search</span>
            </button>
          </form>

          {/* Color Search Pill */}
          <button
            type="button"
            onClick={() => setColorModalOpen(true)}
            className="hidden lg:flex items-center gap-2 bg-white text-[#2B1B17] px-3.5 h-10 rounded-md text-xs font-semibold hover:bg-[#FAF7F2] transition shrink-0"
          >
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A61C24]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#1D4635]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D96B27]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#1D3E8A]" />
            </span>
            <span>Color Search</span>
          </button>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 lg:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/about#stores')}
              className="hidden xl:flex items-center gap-1.5 text-xs text-[#FAF7F2] hover:text-[#DFC07B] transition"
            >
              <MapPin size={16} />
              <span>Find a store</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-1.5 hover:text-[#DFC07B] transition"
                aria-label="Notifications"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-1 bg-[#C59B49] text-[#2B1B17] text-[10px] font-bold px-1.5 rounded-full leading-4">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white text-[#2B1B17] rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b bg-[#FAF7F2]">
                    <span className="font-semibold text-sm">Notifications</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setNotifications([])}
                        className="text-xs px-2.5 py-1 rounded border border-gray-300 hover:bg-gray-100"
                      >
                        Clear all
                      </button>
                      <button onClick={() => setNotifOpen(false)} className="text-gray-500">
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-gray-500">No new notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={`/products/${n.slug}`}
                          onClick={() => setNotifOpen(false)}
                          className="flex items-center gap-3 p-3 hover:bg-[#FAF7F2] transition"
                        >
                          <img
                            src={resolveImageUrl(n.image)}
                            alt={n.title}
                            className="w-11 h-14 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] font-bold text-[#5A1019] uppercase tracking-wider">
                              New Arrival •
                            </div>
                            <div className="text-xs font-medium truncate">{n.title}</div>
                            <div className="text-xs text-gray-500">{formatPrice(n.price)}</div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Account */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-1.5 text-xs hover:text-[#DFC07B] py-1">
                  <User size={20} />
                  <span className="hidden xl:inline max-w-[80px] truncate">{user.fullName.split(' ')[0]}</span>
                </button>
                <div className="hidden group-hover:block absolute right-0 top-full w-48 bg-white text-[#2B1B17] rounded-lg shadow-xl border py-2 z-50">
                  <div className="px-4 py-1.5 text-xs text-gray-500 border-b">{user.email}</div>
                  <Link to="/orders" className="block px-4 py-2 text-xs hover:bg-[#FAF7F2]">
                    My Orders
                  </Link>
                  <Link to="/wishlist" className="block px-4 py-2 text-xs hover:bg-[#FAF7F2]">
                    My Wishlist
                  </Link>
                  <button
                    onClick={logoutUser}
                    className="w-full text-left px-4 py-2 text-xs text-red-700 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="p-1.5 hover:text-[#DFC07B] transition"
                aria-label="Account"
              >
                <User size={20} />
              </button>
            )}

            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-1.5 hover:text-[#DFC07B] transition" aria-label="Wishlist">
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-1 bg-[#C59B49] text-[#2B1B17] text-[10px] font-bold px-1.5 rounded-full leading-4">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative p-1.5 hover:text-[#DFC07B] transition"
              aria-label="Cart"
            >
              <ShoppingBag size={20} />
              {cartSummary.totalCount > 0 && (
                <span className="absolute -top-0.5 -right-1 bg-[#C59B49] text-[#2B1B17] text-[10px] font-bold px-1.5 rounded-full leading-4">
                  {cartSummary.totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* White Category Mega-Menu Bar */}
      <div
        className="hidden lg:block bg-white border-b border-gray-200 relative"
        onMouseLeave={() => setHoveredCat(null)}
      >
        <div className="max-w-[1440px] mx-auto px-8 flex items-center justify-between h-11 text-[13px] font-medium text-[#3D2926]">
          <Link
            to="/collections/new-arrival"
            className="text-[#9E782D] font-semibold hover:text-[#5A1019] transition whitespace-nowrap"
          >
            Just Arrived
          </Link>

          <div className="flex items-center gap-6 xl:gap-8">
            {categories.filter((c) => c.showInNav).map((cat) => (
              <div
                key={cat._id}
                onMouseEnter={() => setHoveredCat(cat.subCategoryGroups?.length ? cat : null)}
                className="relative h-11 flex items-center"
              >
                <Link
                  to={`/collections/${cat.slug}`}
                  className="hover:text-[#5A1019] transition whitespace-nowrap py-2"
                >
                  {cat.name}
                </Link>
              </div>
            ))}
            <Link to="/virtual-shopping" className="hover:text-[#5A1019] transition whitespace-nowrap">
              Virtual Shopping
            </Link>
            <Link to="/blogs" className="hover:text-[#5A1019] transition whitespace-nowrap">
              Blogs
            </Link>
            <Link to="/about" className="hover:text-[#5A1019] transition whitespace-nowrap">
              About
            </Link>
          </div>

          <div className="w-16" />
        </div>

        {/* Mega Menu Dropdown */}
        {hoveredCat && hoveredCat.subCategoryGroups?.length > 0 && (
          <div className="absolute left-0 right-0 top-full bg-white shadow-xl border-t border-gray-100 z-50">
            <div className="max-w-[1200px] mx-auto px-8 py-7 grid grid-cols-3 gap-10">
              {hoveredCat.subCategoryGroups.map((grp, i) => (
                <div key={i}>
                  {grp.groupTitle && (
                    <h4 className="font-semibold text-sm text-[#2B1B17] mb-3 pb-2 border-b border-gray-100">
                      {grp.groupTitle}
                    </h4>
                  )}
                  <ul className="space-y-2.5">
                    {grp.items.map((item, j) => (
                      <li key={j} className="border-b border-gray-50 pb-1.5">
                        <Link
                          to={`/collections/${hoveredCat.slug}?subCategory=${encodeURIComponent(item.name)}`}
                          onClick={() => setHoveredCat(null)}
                          className="text-xs text-[#4A3B37] hover:text-[#5A1019] hover:font-medium transition block"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                    <li className="pt-1">
                      <Link
                        to={`/collections/${hoveredCat.slug}`}
                        onClick={() => setHoveredCat(null)}
                        className="text-xs font-semibold text-[#5A1019] hover:underline"
                      >
                        View All
                      </Link>
                    </li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Quick Search & Scrollable Category Strip (< lg) */}
      <div className="lg:hidden bg-white border-b border-gray-200">
        <div className="px-3 py-2 flex items-center gap-2 bg-[#FAF7F2] border-b border-[#E6DAC8]/60">
          <form onSubmit={handleSearch} className="flex-1 flex items-center bg-white border border-gray-200 rounded-md px-2.5 h-9">
            <Search size={15} className="text-gray-400 mr-1.5 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sarees..."
              className="flex-1 text-xs bg-transparent focus:outline-none min-w-0"
            />
            <button
              type="button"
              onClick={() => setImageSearchOpen(true)}
              className="pl-2 border-l border-gray-200 text-[#5A1019]"
              aria-label="Image Search"
            >
              <ImageIcon size={15} />
            </button>
          </form>
          <button
            type="button"
            onClick={() => setColorModalOpen(true)}
            className="h-9 px-2.5 rounded-md bg-white border border-gray-200 flex items-center gap-1 shrink-0"
            aria-label="Color Search"
          >
            <span className="w-2 h-2 rounded-full bg-[#A61C24]" />
            <span className="w-2 h-2 rounded-full bg-[#1D4635]" />
            <span className="w-2 h-2 rounded-full bg-[#1D3E8A]" />
          </button>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar px-3 py-2 text-xs font-medium text-[#3D2926] whitespace-nowrap">
          <Link to="/collections/new-arrival" className="text-[#9E782D] font-semibold shrink-0">
            Just Arrived
          </Link>
          {categories.filter((c) => c.showInNav).map((cat) => (
            <Link key={cat._id} to={`/collections/${cat.slug}`} className="hover:text-[#5A1019] shrink-0">
              {cat.name}
            </Link>
          ))}
          <Link to="/virtual-shopping" className="shrink-0">Virtual Shopping</Link>
          <Link to="/blogs" className="shrink-0">Blogs</Link>
          <Link to="/about" className="shrink-0">About</Link>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b shadow-lg px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="flex bg-[#FAF7F2] rounded-md border px-3 py-2 gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sarees..."
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            <button type="submit" className="text-[#5A1019]">
              <Search size={18} />
            </button>
          </form>
          <div className="flex gap-2">
            <button
              onClick={() => { setColorModalOpen(true); setMobileMenuOpen(false); }}
              className="flex-1 py-2 text-xs font-semibold border rounded-md text-[#5A1019]"
            >
              Color Search
            </button>
            <button
              onClick={() => { setImageSearchOpen(true); setMobileMenuOpen(false); }}
              className="flex-1 py-2 text-xs font-semibold border rounded-md text-[#5A1019]"
            >
              Image Search
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link to="/collections/new-arrival" onClick={() => setMobileMenuOpen(false)} className="py-1.5 font-semibold text-[#9E782D]">
              Just Arrived
            </Link>
            {categories.map((cat) => (
              <Link key={cat._id} to={`/collections/${cat.slug}`} onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                {cat.name}
              </Link>
            ))}
            <Link to="/virtual-shopping" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Virtual Shopping</Link>
            <Link to="/blogs" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Blogs</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">About</Link>
          </div>
        </div>
      )}
    </header>
  );
}
