import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Upload,
  Video,
  ShieldCheck,
  Award,
  Sparkles,
  Globe,
  CreditCard,
  Headphones,
  Play,
  Instagram,
  MapPin,
  Phone,
  ArrowRight,
  Calendar,
  Star,
} from 'lucide-react';
import { api, FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { FloralVineSide, KolamCorner, KolamMandala } from '../components/KolamDecor';

const QUICK_WEAVES = [
  { name: 'Linen', slug: 'linen-sarees', bg: '#7A3E12', img: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=500&q=80' },
  { name: 'Kanchipuram Silk', slug: 'silk', bg: '#134A36', img: 'https://images.unsplash.com/photo-1609748340878-f2174f3b4f6e?auto=format&fit=crop&w=500&q=80' },
  { name: 'Banarasi', slug: 'silk?subCategory=Banaras', bg: '#6E4715', img: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=500&q=80' },
  { name: 'Kota', slug: 'fancy?subCategory=Kota', bg: '#3C1D59', img: 'https://images.unsplash.com/photo-1583391733981-8b530b75d244?auto=format&fit=crop&w=500&q=80' },
  { name: 'Kanchi Cotton', slug: 'cotton?subCategory=Kanchi', bg: '#7D172E', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=500&q=80' },
  { name: 'Tussar', slug: 'tussar-saree', bg: '#164B47', img: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=500&q=80' },
];

const FINDER_FABRICS = ['Kanjivaram', 'Banarasi', 'Chanderi', 'Paithani', 'Tussar Silk', 'Cotton Silk'];
const FINDER_PRICES = [
  { label: 'Any Price', min: '', max: '' },
  { label: 'Under ₹5,000', min: '', max: '5000' },
  { label: '₹5,000–₹10,000', min: '5000', max: '10000' },
  { label: '₹10,000–₹25,000', min: '10000', max: '25000' },
  { label: 'Above ₹25,000', min: '25000', max: '' },
  { label: 'Above ₹55,000', min: '55000', max: '' },
];
const FINDER_COLORS = [
  { name: 'Red', hex: '#8E1D2C' },
  { name: 'Pink', hex: '#BD5C7B' },
  { name: 'Blue', hex: '#26427A' },
  { name: 'Green', hex: '#235943' },
  { name: 'Gold', hex: '#F3C15A' },
  { name: 'Beige', hex: '#DFD2C3', label: 'Pastel' },
  { name: 'Black', hex: '#181818' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { banners, setImageSearchOpen, siteConfig } = useStore();

  const [heroIdx, setHeroIdx] = useState(0);
  const [festIdx, setFestIdx] = useState(0);
  const [raagamIdx, setRaagamIdx] = useState(0);

  const [newArrivals, setNewArrivals] = useState([]);
  const [trending, setTrending] = useState([]);
  const [snehasPicks, setSnehasPicks] = useState([]);
  const [maharaniProducts, setMaharaniProducts] = useState([]);
  const [dolaFeatured, setDolaFeatured] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [featuredReviews, setFeaturedReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('trending');

  // Find Your Saree state
  const [selFabric, setSelFabric] = useState('Kanjivaram');
  const [selPrice, setSelPrice] = useState(FINDER_PRICES[0]);
  const [selColor, setSelColor] = useState('Red');
  const [finderResults, setFinderResults] = useState([]);
  const [finderTotal, setFinderTotal] = useState(0);

  const newArrRef = useRef(null);
  const trendRef = useRef(null);

  const heroSlides = banners.filter((b) => b.section === 'hero' && b.isActive);
  const festSlides = banners.filter((b) => b.section === 'fest_weave' && b.isActive);
  const raagamSlides = banners.filter((b) => b.section === 'raagam' && b.isActive);
  const occasionCards = banners.filter((b) => b.section === 'occasion' && b.isActive);
  const lookCards = banners.filter((b) => b.section === 'shop_the_look' && b.isActive);
  const igCards = banners.filter((b) => b.section === 'instagram' && b.isActive);
  const saleBanner = banners.find((b) => b.section === 'sale_banner' && b.isActive);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [newR, trendR, snehaR, maharaniR, dolaR, blogR, revR] = await Promise.all([
          api.get('/products?isNewArrival=true&limit=10'),
          api.get('/products?isTrending=true&limit=10'),
          api.get('/products?isSnehasPick=true&limit=10'),
          api.get('/products?isMaharani=true&limit=8'),
          api.get('/products?isFestEligible=true&limit=2'),
          api.get('/blogs'),
          api.get('/reviews/featured'),
        ]);
        setNewArrivals(newR.data.products || []);
        setTrending(trendR.data.products || []);
        setSnehasPicks(snehaR.data.products || []);
        setMaharaniProducts(maharaniR.data.products || []);
        setDolaFeatured(dolaR.data.products || []);
        setBlogs(blogR.data || []);
        setFeaturedReviews(revR.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadHomeData();
  }, []);

  useEffect(() => {
    const fetchFinder = async () => {
      try {
        const params = new URLSearchParams({ limit: 4 });
        if (selFabric) params.set('weave', selFabric);
        if (selColor) params.set('colorFamily', selColor);
        if (selPrice.min) params.set('minPrice', selPrice.min);
        if (selPrice.max) params.set('maxPrice', selPrice.max);
        const res = await api.get(`/products?${params.toString()}`);
        setFinderResults(res.data.products || []);
        setFinderTotal(res.data.total || 0);
      } catch {
        setFinderResults([]);
        setFinderTotal(0);
      }
    };
    fetchFinder();
  }, [selFabric, selPrice, selColor]);

  // Auto-advance hero carousel
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % heroSlides.length), 5500);
    return () => clearInterval(t);
  }, [heroSlides.length]);

  const scrollRow = (ref, dir) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const currentHero = heroSlides[heroIdx] || {};
  const displayedTrending = activeTab === 'trending' ? trending : snehasPicks;

  return (
    <div className="bg-[#FAF7F2]">
      {/* 1. HERO CAROUSEL (LEFT MODEL FULL-BODY FRAMING + RIGHT MAROON BLEND + GOLDEN FLORAL) */}
      <section className="relative h-[460px] sm:h-[540px] lg:h-[600px] bg-[#420A11] overflow-hidden">
        {heroSlides.length > 0 && (
          <>
            <div className="absolute inset-y-0 left-0 w-full md:w-[62%]">
              <img
                src={resolveImageUrl(currentHero.imageUrl)}
                alt={currentHero.title}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-full h-full object-cover object-[center_18%] transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#420A11] via-[#420A11]/55 to-transparent md:bg-gradient-to-r md:from-black/15 md:via-[#420A11]/35 md:to-[#420A11]" />
            </div>
            <div className="hidden md:block absolute inset-y-0 right-0 w-[42%] bg-[#420A11]" />
            <FloralVineSide className="hidden md:block absolute top-2 right-6 w-28 h-64 opacity-35" />
            <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 lg:px-16 flex items-end pb-12 justify-center md:items-center md:pb-0 md:justify-end">
              <div className="max-w-xl text-center text-white space-y-4">
                {currentHero.badgeText && (
                  <div className="inline-block text-[11px] tracking-[0.28em] uppercase text-[#DFC07B] border-b border-[#C59B49]/50 pb-1">
                    {currentHero.badgeText}
                  </div>
                )}
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F5C542] leading-tight drop-shadow">
                  {currentHero.title}
                </h1>
                <p className="text-sm sm:text-base text-[#FAF7F2]/90 max-w-md mx-auto">
                  {currentHero.subtitle}
                </p>
                <div className="pt-2">
                  <Link
                    to={currentHero.ctaLink || '/collections/all'}
                    className="inline-block px-8 py-3 rounded-md bg-[#FAF7F2] hover:bg-[#DFC07B] text-[#5A1019] font-bold text-sm tracking-wider uppercase shadow-lg transition"
                  >
                    {currentHero.ctaText || 'SHOP NOW'}
                  </Link>
                </div>
              </div>
            </div>

            <button
              onClick={() => setHeroIdx((heroIdx - 1 + heroSlides.length) % heroSlides.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#2B1B17] flex items-center justify-center shadow hover:bg-white"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setHeroIdx((heroIdx + 1) % heroSlides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#2B1B17] flex items-center justify-center shadow hover:bg-white"
            >
              <ChevronRight size={20} />
            </button>

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setHeroIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === heroIdx ? 'w-7 bg-[#DFC07B]' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* 2. 6-CARD QUICK CATEGORY STRIP (DYNAMICALLY STYLED FROM ADMIN, SWIPEABLE ON MOBILE) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-10 lg:py-14">
        <div className="flex overflow-x-auto no-scrollbar snap-x gap-4 pb-2 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible">
          {QUICK_WEAVES.map((w) => {
            const catStyle = siteConfig?.categoryStripStyle || 'pop_out';
            if (catStyle === 'pop_out') {
              return (
                <Link key={w.name} to={`/collections/${w.slug}`} className="group text-center pt-5 min-w-[125px] sm:min-w-[145px] lg:min-w-0 snap-start">
                  <div
                    className="relative aspect-[4/4.2] rounded-2xl shadow-md group-hover:-translate-y-1 transition-transform"
                    style={{ backgroundColor: w.bg }}
                  >
                    <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                      <KolamMandala className="w-40 h-40 -right-6 -bottom-6 absolute opacity-15" />
                    </div>
                    <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-white/80 z-10" />
                    <div className="absolute inset-x-3 bottom-0 -top-6 z-10 overflow-hidden rounded-t-xl">
                      <img
                        src={w.img}
                        alt={w.name}
                        onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                        className="w-full h-full object-cover object-[center_12%] group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                  <div className="mt-3 text-sm font-medium text-[#2B1B17] group-hover:text-[#5A1019]">
                    {w.name}
                  </div>
                </Link>
              );
            }
            const outerShape =
              catStyle === 'temple_arch'
                ? 'rounded-t-[100px] rounded-b-2xl aspect-[4/4.5]'
                : catStyle === 'circle_medallion'
                ? 'rounded-full aspect-square border-2 border-[#DFC07B]'
                : catStyle === 'diamond_frame'
                ? 'rounded-tl-3xl rounded-br-3xl rounded-tr-md rounded-bl-md aspect-[4/4.3] border-2 border-[#DFC07B]'
                : 'rounded-2xl aspect-[4/4.3]';
            const innerShape =
              catStyle === 'temple_arch'
                ? 'rounded-t-[94px] rounded-b-xl'
                : catStyle === 'circle_medallion'
                ? 'rounded-full'
                : catStyle === 'diamond_frame'
                ? 'rounded-tl-2xl rounded-br-2xl'
                : 'rounded-xl';
            return (
              <Link key={w.name} to={`/collections/${w.slug}`} className="group text-center min-w-[125px] sm:min-w-[145px] lg:min-w-0 snap-start">
                <div
                  className={`relative overflow-hidden p-2 shadow-sm group-hover:-translate-y-1 transition-transform ${outerShape}`}
                  style={{ backgroundColor: w.bg }}
                >
                  <div className={`relative w-full h-full border border-[#DFC07B]/60 overflow-hidden ${innerShape}`}>
                    <img
                      src={w.img}
                      alt={w.name}
                      onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                      className="w-full h-full object-cover object-[center_18%] group-hover:scale-105 transition-transform duration-500"
                    />
                    <KolamCorner className="absolute top-1 left-1 w-6 h-6 opacity-80" />
                    <KolamCorner className="absolute bottom-1 right-1 w-6 h-6 rotate-180 opacity-80" />
                  </div>
                </div>
                <div className="mt-2.5 text-sm font-medium text-[#2B1B17] group-hover:text-[#5A1019]">
                  {w.name}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. SHOP THE FEST BY WEAVE */}
      <section className="bg-[#5A1019] text-white py-14 px-4 lg:px-8">
        <div className="max-w-[1360px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] tracking-[0.22em] text-[#DFC07B] uppercase mb-1">
                ✦ THE GREAT FAIRY SAREE FEST ✦
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">Shop the Fest by Weave</h2>
              <p className="text-xs sm:text-sm text-[#EADFD5] mt-1">
                Buy 2 sarees get <span className="text-[#F5C542] font-semibold">10% off</span> · Buy 3 or more get{' '}
                <span className="text-[#F5C542] font-semibold">20% off</span>. Applied in your bag, no code needed.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/25 bg-[#420A11] text-xs">
                <Clock size={14} className="text-[#DFC07B]" />
                <span>ENDS 31 DEC · 7 DAYS LEFT</span>
              </div>
              <Link
                to="/collections/fairy-saree-fest"
                className="px-5 py-2.5 rounded-lg bg-[#E6D5A9] hover:bg-[#DFC07B] text-[#2B1B17] text-xs font-semibold transition"
              >
                Shop All Fest Sarees
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(festSlides.length > 0 ? festSlides.slice(festIdx, festIdx + 2) : []).map((slide) => (
                <Link key={slide._id} to={slide.ctaLink || '/collections/fairy-saree-fest'} className="group block">
                  <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#420A11] border border-white/15 relative">
                    <img
                      src={resolveImageUrl(slide.imageUrl)}
                      alt={slide.title}
                      onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-6">
                      <div>
                        <div className="font-serif text-2xl text-[#FAF7F2]">{slide.title}</div>
                        <div className="text-xs text-[#DFC07B]">{slide.subtitle}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 text-sm">
                    <span className="font-serif text-lg">{slide.title}</span>
                    <span className="text-xs tracking-wider text-[#DFC07B] group-hover:translate-x-1 transition">
                      {slide.ctaText || 'SHOP NOW'} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            {festSlides.length > 2 && (
              <button
                onClick={() => setFestIdx((festIdx + 1) % Math.max(1, festSlides.length - 1))}
                className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#2B1B17] items-center justify-center shadow-lg"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4. SHOP BY OCCASION */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Shop by Occasion</h2>
            <p className="text-xs sm:text-sm text-[#6E5A56] mt-1">
              Every celebration has its saree. Find yours by the moment.
            </p>
          </div>
          <Link
            to="/collections/all"
            className="px-5 py-2.5 rounded-md bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-semibold transition"
          >
            Explore Collection
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {occasionCards[0] && (
            <Link
              to={occasionCards[0].ctaLink || '/collections/maharani-bridal-collection'}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[380px] group"
            >
              <img
                src={resolveImageUrl(occasionCards[0].imageUrl)}
                alt={occasionCards[0].title}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <div className="text-white">
                  <div className="font-serif text-3xl">{occasionCards[0].title}</div>
                  <div className="text-xs text-white/80">{occasionCards[0].subtitle}</div>
                </div>
              </div>
            </Link>
          )}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {occasionCards.slice(1, 5).map((occ) => (
              <Link
                key={occ._id}
                to={occ.ctaLink || '/collections/all'}
                className="relative rounded-2xl overflow-hidden min-h-[180px] group"
              >
                <img
                  src={resolveImageUrl(occ.imageUrl)}
                  alt={occ.title}
                  onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition bg-white text-[#2B1B17] text-[10px] font-bold px-3 py-1 rounded-full">
                  SHOP NOW →
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex items-end p-4">
                  <div className="text-white">
                    <div className="font-serif text-xl">{occ.title}</div>
                    <div className="text-[11px] text-white/80">{occ.subtitle}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FIND YOUR SAREE INTERACTIVE FILTER */}
      <div className="gold-ornate-strip" />
      <section className="bg-[#FAF3E6] py-14 px-4 lg:px-8">
        <div className="max-w-[1360px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#5A1019]">Find Your Saree</h2>
                <p className="text-xs sm:text-sm text-[#6E5A56] mt-1">
                  Choose a weave and a colour — we&apos;ll narrow the collection to match.
                </p>
              </div>

              {/* Fabric / Weave */}
              <div>
                <div className="text-xs font-medium text-[#6E5A56] mb-2">Fabric / Weave</div>
                <div className="flex flex-wrap gap-2">
                  {FINDER_FABRICS.map((f) => (
                    <button
                      key={f}
                      onClick={() => setSelFabric(f)}
                      className={`px-4 py-2 rounded-full text-xs font-medium transition ${
                        selFabric === f
                          ? 'bg-[#5A1019] text-white shadow'
                          : 'bg-white text-[#2B1B17] hover:bg-white/80'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <div className="text-xs font-medium text-[#6E5A56] mb-2">Price Range</div>
                <div className="flex flex-wrap gap-2">
                  {FINDER_PRICES.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => setSelPrice(p)}
                      className={`px-4 py-2 rounded-full text-xs font-medium transition ${
                        selPrice.label === p.label
                          ? 'bg-[#C59B49] text-white shadow'
                          : 'bg-white text-[#2B1B17] hover:bg-white/80'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colour */}
              <div>
                <div className="text-xs font-medium text-[#6E5A56] mb-2">Colour</div>
                <div className="flex flex-wrap gap-3">
                  {FINDER_COLORS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelColor(c.name)}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`w-12 h-12 rounded-lg border-2 transition ${
                          selColor === c.name ? 'border-[#5A1019] ring-2 ring-[#5A1019]/30 scale-105' : 'border-white'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-[11px] text-[#2B1B17]">{c.label || c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Preview Card */}
            <div className="lg:col-span-5">
              <Link
                to={`/collections/all?weave=${encodeURIComponent(selFabric)}&colorFamily=${encodeURIComponent(selColor)}`}
                className="block relative aspect-[4/3] rounded-2xl overflow-hidden shadow-xl group"
              >
                <img
                  src={resolveImageUrl(finderResults[0]?.images?.[0] || QUICK_WEAVES[1].img)}
                  alt={`${selFabric} Collection`}
                  onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end justify-center p-6 text-center">
                  <div>
                    <div className="text-xs text-[#DFC07B] uppercase tracking-widest">{selFabric} Saree</div>
                    <div className="font-serif text-4xl text-white">Collection</div>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Selected Summary Bar (matching screenshot) */}
          <div className="mt-8 pt-6 border-t border-[#E6DAC8] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={resolveImageUrl(finderResults[0]?.images?.[0] || QUICK_WEAVES[1].img)}
                alt={selFabric}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-24 h-16 rounded-lg object-cover border border-[#DFC07B]/50 shadow-xs"
              />
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#DFC07B]/40 text-[#7A5616] text-[10px] font-semibold">
                  Selected
                </span>
                <div className="font-serif text-2xl text-[#2B1B17] mt-0.5">
                  {selFabric} · {selColor}
                </div>
                <div className="text-xs text-[#6E5A56]">{finderTotal} sarees match your selection</div>
              </div>
            </div>
            <Link
              to={`/collections/all?weave=${encodeURIComponent(selFabric)}&colorFamily=${encodeURIComponent(selColor)}${selPrice.min ? `&minPrice=${selPrice.min}` : ''}${selPrice.max ? `&maxPrice=${selPrice.max}` : ''}`}
              className="px-7 py-3 rounded-md bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-semibold transition"
            >
              View Sarees
            </Link>
          </div>
        </div>
      </section>
      <div className="gold-ornate-strip" />

      {/* 6. NEW ARRIVALS */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">New Arrivals</h2>
            <p className="text-xs sm:text-sm text-[#6E5A56] mt-1">Freshly added sarees, selected for you.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/collections/new-arrival" className="text-xs font-semibold text-[#5A1019] hover:underline">
              View All
            </Link>
            <button
              onClick={() => scrollRow(newArrRef, -1)}
              className="w-9 h-9 rounded-full border border-gray-300 flex items-center justify-center hover:bg-white"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => scrollRow(newArrRef, 1)}
              className="w-9 h-9 rounded-full bg-[#5A1019] text-white flex items-center justify-center hover:bg-[#420A11]"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div ref={newArrRef} className="flex gap-5 overflow-x-auto no-scrollbar pb-2">
          {newArrivals.map((p) => (
            <div key={p._id} className="min-w-[230px] sm:min-w-[255px] max-w-[260px]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>

      {/* 7. HAVE A SAREE IN MIND? (SEARCH BY IMAGE BANNER) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-14">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#5A1019] to-[#420A11] rounded-2xl p-8 lg:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#DFC07B]/30">
          <KolamMandala className="absolute -left-16 -top-16 w-80 h-80 opacity-15" />
          <FloralVineSide className="hidden lg:block absolute right-2 top-2 w-24 h-60 opacity-20" />
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-serif text-3xl sm:text-4xl">Have a saree in mind?</h2>
            <p className="text-xs sm:text-sm text-[#EADFD5] max-w-md">
              Upload a photo, screenshot or inspiration image and we&apos;ll find similar sarees in our catalogue — by colour, pattern, border or overall look.
            </p>
            <button
              onClick={() => setImageSearchOpen(true)}
              className="w-full max-w-md bg-[#FAF7F2] hover:bg-white text-[#2B1B17] rounded-xl p-5 flex items-center justify-center gap-4 shadow-lg transition"
            >
              <div className="w-10 h-10 rounded-full bg-[#F4ECE1] flex items-center justify-center text-[#5A1019]">
                <Upload size={18} />
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold">Search by Image</div>
                <div className="text-[11px] text-gray-500">Drag &amp; drop or click to upload</div>
              </div>
            </button>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {dolaFeatured.map((p) => (
              <div key={p._id} className="bg-white rounded-xl p-3 text-[#2B1B17] shadow-lg">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. THE KANJIVARAM EDIT (WITH GOLDEN FLORAL WATERMARK & ORNATE CARDS) */}
      <section className="relative bg-[#2B060B] text-white py-14 px-4 lg:px-8 overflow-hidden">
        {/* Golden Floral Mandala Background */}
        <svg viewBox="0 0 400 400" className="pointer-events-none absolute -top-20 -left-20 w-[440px] h-[440px] text-[#DFC07B]/10" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="200" cy="200" r="180" strokeDasharray="6 6" />
          <circle cx="200" cy="200" r="140" />
          <circle cx="200" cy="200" r="95" strokeDasharray="4 4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse key={deg} cx="200" cy="95" rx="26" ry="75" transform={`rotate(${deg} 200 200)`} />
          ))}
        </svg>
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute bottom-0 right-1/3 w-72 h-72 text-[#DFC07B]/10" fill="none" stroke="currentColor" strokeWidth="1">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path key={deg} d="M100 100 Q130 40 100 15 Q70 40 100 100" transform={`rotate(${deg} 100 100)`} />
          ))}
        </svg>

        <div className="relative max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-serif text-4xl sm:text-5xl text-[#FAF7F2]">The Kanjivaram Edit</h2>
            <p className="text-sm text-[#EADFD5] max-w-lg leading-relaxed">
              Woven in the finest Mulberry silk, each Kanjivaram carries the legacy of three generations of artisans — real zari, enduring weight, and colour that lasts a lifetime.
            </p>
            <Link
              to="/collections/silk"
              className="inline-block px-7 py-3 rounded-md bg-[#7A1A26] hover:bg-[#5A1019] border border-[#DFC07B]/60 text-xs font-semibold tracking-wider uppercase transition"
            >
              Explore Kanjivaram
            </Link>
            <div className="grid grid-cols-4 gap-3 pt-4">
              {newArrivals.slice(0, 4).map((p) => (
                <Link
                  key={p._id}
                  to={`/products/${p.slug}`}
                  className="relative aspect-square rounded-xl overflow-hidden border-2 border-[#DFC07B]/40 hover:border-[#DFC07B] transition shadow-lg"
                >
                  <img
                    src={resolveImageUrl(p.images?.[0])}
                    alt={p.name}
                    onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                    className="w-full h-full object-cover object-top"
                  />
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/4.5] rounded-2xl overflow-hidden border-2 border-[#DFC07B]/40 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"
                alt="The Kanjivaram Edit"
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. TRENDING & SNEHA'S PICKS (AUTO-SCROLLING HORIZONTALLY, PAUSE ON HOVER) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-14 overflow-hidden">
        <div className="text-center space-y-4 mb-8">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Trending &amp; Sneha&apos;s Picks</h2>
          <div className="inline-flex bg-[#EFE5D6] p-1 rounded-full">
            <button
              onClick={() => setActiveTab('trending')}
              className={`px-6 py-2 rounded-full text-xs font-semibold transition ${
                activeTab === 'trending' ? 'bg-[#5A1019] text-white' : 'text-[#2B1B17]'
              }`}
            >
              Trending Now
            </button>
            <button
              onClick={() => setActiveTab('sneha')}
              className={`px-6 py-2 rounded-full text-xs font-semibold transition ${
                activeTab === 'sneha' ? 'bg-[#5A1019] text-white' : 'text-[#2B1B17]'
              }`}
            >
              Sneha&apos;s Picks
            </button>
          </div>
        </div>

        <div className="overflow-hidden py-2">
          <div className="animate-marquee-cards gap-5">
            {[...displayedTrending, ...displayedTrending].map((p, idx) => (
              <div key={`${p._id}-${idx}`} className="w-[240px] sm:w-[260px] shrink-0 mr-5">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. SALE IS LIVE BANNER (ADMIN UPLOADABLE IMAGE OR DEFAULT CARD) */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-14">
        {saleBanner && saleBanner.imageUrl ? (
          <Link to={saleBanner.ctaLink || '/collections/fairy-saree-fest'} className="block rounded-2xl overflow-hidden shadow-lg border border-[#E6DAC8]">
            <img
              src={resolveImageUrl(saleBanner.imageUrl)}
              alt={saleBanner.title || 'Sale is Live'}
              onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
              className="w-full max-h-[340px] object-cover"
            />
          </Link>
        ) : (
          <div className="bg-[#FAF3E8] border-y-8 border-[#8B1A24] rounded-2xl p-6 sm:p-10 shadow-md flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="w-36 h-36 rounded-full bg-[#5A1019] border-4 border-[#C59B49] flex flex-col items-center justify-center text-center text-[#DFC07B] shrink-0 shadow-lg">
              <span className="text-[10px] tracking-widest uppercase">The Great</span>
              <span className="font-serif text-2xl font-bold leading-tight">Fairy Saree</span>
              <span className="text-xs tracking-widest uppercase">FEST</span>
            </div>

            <div className="flex-1 text-center lg:text-left space-y-3">
              <span className="inline-block bg-[#5A1019] text-white text-xs px-4 py-1 rounded-full">
                ◆ Sale is Live ◆
              </span>
              <div className="grid grid-cols-2 gap-6 max-w-xl bg-white/80 border border-[#C59B49]/40 rounded-xl p-4">
                <div>
                  <div className="text-xs text-[#6E5A56]">Buy 2 Sarees</div>
                  <div className="font-serif text-4xl font-bold text-[#8B1A24]">10% <span className="text-lg">Off</span></div>
                </div>
                <div className="border-l border-[#C59B49]/40 pl-6">
                  <div className="text-xs text-[#6E5A56]">Buy 3 Sarees</div>
                  <div className="font-serif text-4xl font-bold text-[#8B1A24]">20% <span className="text-lg">Off</span></div>
                </div>
              </div>
            </div>

            <div className="text-center space-y-3">
              <div className="text-xs font-semibold tracking-wider text-[#5A1019]">16TH DEC TO 31 DEC 2026</div>
              <Link
                to="/collections/fairy-saree-fest"
                className="inline-block px-8 py-3 rounded-md bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-bold tracking-wider uppercase transition"
              >
                SHOP NOW
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 11. MAHARANI SHOWCASE (4 OPPOSITE VERTICAL SCROLLING COLUMNS, 2 VISIBLE ON MOBILE) */}
      <section className="maharani-mosaic bg-gradient-to-b from-[#420A11] to-[#2B060B] text-white px-2 sm:px-4 lg:px-8 overflow-hidden h-[460px] sm:h-[560px] lg:h-[620px] relative">
        <div className="max-w-[1440px] mx-auto h-full grid grid-cols-12 gap-2.5 sm:gap-3.5 items-center">
          {/* Column 1 - Scrolls UP (Visible on mobile & desktop) */}
          <div className="col-span-3 md:col-span-2 h-full overflow-hidden">
            <div className="animate-vertical-up space-y-2.5 sm:space-y-3.5">
              {[...maharaniProducts, ...maharaniProducts].map((p, idx) => (
                <Link key={`c1-${p._id}-${idx}`} to={`/products/${p.slug}`} className="block aspect-[3/4] rounded-xl overflow-hidden border border-white/20">
                  <img src={resolveImageUrl(p.images?.[0])} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }} className="w-full h-full object-cover object-top" />
                </Link>
              ))}
            </div>
          </div>

          {/* Column 2 - Scrolls DOWN (Desktop/Tablet) */}
          <div className="hidden md:block md:col-span-2 h-full overflow-hidden">
            <div className="animate-vertical-down space-y-3.5">
              {[...maharaniProducts.slice().reverse(), ...maharaniProducts.slice().reverse()].map((p, idx) => (
                <Link key={`c2-${p._id}-${idx}`} to={`/products/${p.slug}`} className="block aspect-[3/4] rounded-xl overflow-hidden border border-white/20">
                  <img src={resolveImageUrl(p.images?.[0])} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }} className="w-full h-full object-cover object-top" />
                </Link>
              ))}
            </div>
          </div>

          {/* Center Title & CTA */}
          <div className="col-span-6 md:col-span-4 text-center py-6 px-2 sm:px-4 space-y-3 sm:space-y-4 z-10 bg-gradient-to-b from-transparent via-[#36070D]/85 to-transparent">
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl tracking-[0.14em] sm:tracking-[0.18em]">MAHARANI</h2>
            <div className="w-16 sm:w-24 h-px bg-[#DFC07B] mx-auto" />
            <p className="text-[11px] sm:text-sm text-[#EADFD5]">Limited pieces. Exceptional craftsmanship.</p>
            <div className="pt-1 sm:pt-2">
              <Link
                to="/collections/maharani-bridal-collection"
                className="inline-block px-5 sm:px-8 py-2.5 sm:py-3 rounded-md bg-white hover:bg-[#DFC07B] text-[#2B1B17] text-[11px] sm:text-xs font-semibold transition shadow-lg"
              >
                Discover Maharani
              </Link>
            </div>
          </div>

          {/* Column 3 - Scrolls UP (Desktop/Tablet) */}
          <div className="hidden md:block md:col-span-2 h-full overflow-hidden">
            <div className="animate-vertical-up space-y-3.5">
              {[...maharaniProducts.slice(1), ...maharaniProducts.slice(0, 1), ...maharaniProducts.slice(1), ...maharaniProducts.slice(0, 1)].map((p, idx) => (
                <Link key={`c3-${p._id}-${idx}`} to={`/products/${p.slug}`} className="block aspect-[3/4] rounded-xl overflow-hidden border border-white/20">
                  <img src={resolveImageUrl(p.images?.[0])} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }} className="w-full h-full object-cover object-top" />
                </Link>
              ))}
            </div>
          </div>

          {/* Column 4 - Scrolls DOWN (Visible on mobile & desktop) */}
          <div className="col-span-3 md:col-span-2 h-full overflow-hidden">
            <div className="animate-vertical-down space-y-2.5 sm:space-y-3.5">
              {[...maharaniProducts, ...maharaniProducts].map((p, idx) => (
                <Link key={`c4-${p._id}-${idx}`} to={`/products/${p.slug}`} className="block aspect-[3/4] rounded-xl overflow-hidden border border-white/20">
                  <img src={resolveImageUrl(p.images?.[0])} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }} className="w-full h-full object-cover object-top" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. SHOP WITH US LIVE */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-14">
        <div className="relative bg-[#F4ECE1] border border-[#DFC07B]/50 rounded-2xl p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm overflow-hidden">
          <KolamCorner className="absolute top-2 left-2 w-10 h-10 opacity-75" />
          <KolamCorner className="absolute bottom-2 right-2 w-10 h-10 rotate-180 opacity-75" />
          <div className="lg:col-span-6 aspect-[16/10] rounded-xl overflow-hidden border-2 border-white shadow">
            <img
              src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80"
              alt="Shop With Us Live"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 text-center space-y-5">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Shop With Us Live.</h2>
            <p className="text-xs sm:text-sm text-[#6E5A56] max-w-md mx-auto">
              Explore sarees through a personal video shopping session. See the saree in real light, ask questions, and get help choosing from our team.
            </p>
            <div className="grid grid-cols-4 gap-3 pt-2">
              {[
                { icon: Sparkles, label: 'Personalized Guidance' },
                { icon: Video, label: 'Real-time Experience' },
                { icon: Award, label: 'Trusted Experts' },
                { icon: ShieldCheck, label: 'Secure & Private' },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-1.5">
                  <item.icon size={22} className="text-[#5A1019]" />
                  <span className="text-[11px] font-medium text-[#2B1B17] leading-tight">{item.label}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/virtual-shopping"
                className="inline-block px-7 py-3 rounded-md bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-semibold transition"
              >
                Book a Session
              </Link>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6E5A56] mt-2">
                <Calendar size={12} /> Choose your preferred date &amp; time
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13. RAAGAM SILK COTTON SLIDER */}
      {raagamSlides.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-14">
          <Link
            to={raagamSlides[raagamIdx]?.ctaLink || '/collections/silk-cotton'}
            className="block relative h-64 sm:h-80 rounded-2xl overflow-hidden shadow-lg"
          >
            <img
              src={resolveImageUrl(raagamSlides[raagamIdx]?.imageUrl)}
              alt={raagamSlides[raagamIdx]?.title}
              onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-[#C25D1F]/75 to-[#C25D1F]/95 flex items-center justify-end p-8 sm:p-14">
              <div className="text-right text-white max-w-md">
                <div className="font-serif text-4xl sm:text-5xl font-bold">{raagamSlides[raagamIdx]?.title}</div>
                <p className="text-xs sm:text-sm mt-2 text-white/90">{raagamSlides[raagamIdx]?.subtitle}</p>
              </div>
            </div>
          </Link>
          <div className="flex justify-center gap-2 mt-4">
            {raagamSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setRaagamIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === raagamIdx ? 'w-7 bg-[#9E782D]' : 'w-2 bg-[#5A1019]/40'
                }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* 14. SHOP THE LOOK */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Shop the Look</h2>
            <p className="text-xs sm:text-sm text-[#6E5A56] mt-1">Inspired by Snehalayaa moments.</p>
          </div>
          <Link
            to="/collections/maharani-bridal-collection"
            className="px-5 py-2.5 rounded-md bg-[#5A1019] text-white text-xs font-semibold"
          >
            Explore Collection
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {lookCards.map((card) => (
            <Link key={card._id} to={card.ctaLink || '/collections/silk'} className="aspect-[3/4] rounded-2xl overflow-hidden group shadow">
              <img
                src={resolveImageUrl(card.imageUrl)}
                alt={card.title}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* 15. FOLLOW ON INSTAGRAM */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-14">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {igCards.map((ig) => (
            <a
              key={ig._id}
              href={ig.ctaLink || 'https://instagram.com'}
              target="_blank"
              rel="noreferrer"
              className="relative aspect-[3/4] rounded-xl overflow-hidden group shadow-sm"
            >
              <img
                src={resolveImageUrl(ig.imageUrl)}
                alt={ig.title}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              {ig.meta?.isVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/15">
                  <div className="w-11 h-11 rounded-full bg-white/85 text-[#5A1019] flex items-center justify-center">
                    <Play size={18} fill="currentColor" />
                  </div>
                </div>
              )}
              <div className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center">
                <Instagram size={14} />
              </div>
            </a>
          ))}
        </div>
        <div className="text-center mt-5">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#5A1019] hover:underline"
          >
            <Instagram size={16} /> Follow on Instagram <span className="text-gray-500">@snehalayaasilks</span>
          </a>
        </div>
      </section>

      {/* 16. SNEHALAYAA DELIVERED WORLDWIDE */}
      <section className="bg-[#5A1019] text-white py-14 px-4 lg:px-8">
        <div className="max-w-[1200px] mx-auto text-center space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl">Snehalayaa, Delivered Worldwide</h2>
          <p className="text-xs sm:text-sm text-[#EADFD5] max-w-xl mx-auto">
            Explore sarees through a personal video shopping session. See the saree in real light, ask questions, and get help choosing from our team.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {[
              { icon: Globe, title: 'International Delivery', sub: 'Shipping to 40+ countries' },
              { icon: CreditCard, title: 'Secure Payments', sub: 'Global cards, UPI & wallets' },
              { icon: Headphones, title: 'Virtual Help', sub: 'Live video shopping assistance' },
            ].map((box) => (
              <div key={box.title} className="rounded-xl border border-white/20 bg-white/5 p-6 space-y-2">
                <box.icon size={28} strokeWidth={1.4} className="mx-auto text-[#DFC07B]" />
                <div className="font-serif text-xl">{box.title}</div>
                <div className="text-xs text-[#EADFD5]">{box.sub}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/collections/all" className="px-6 py-2.5 rounded-md bg-white text-[#5A1019] text-xs font-semibold">
              Shop Internationally
            </Link>
            <Link to="/about" className="px-6 py-2.5 rounded-md border border-white/40 text-white text-xs font-semibold">
              About Snehalayaa
            </Link>
          </div>
        </div>
      </section>

      {/* 17. FOUNDER MESSAGE */}
      <section className="max-w-[1200px] mx-auto px-4 lg:px-8 py-14">
        <div className="relative bg-[#F4ECE1] border border-[#DFC07B]/50 rounded-2xl p-6 lg:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center overflow-hidden">
          <FloralVineSide className="hidden md:block absolute right-3 top-2 w-24 h-64 opacity-25" />
          <div className="md:col-span-4 aspect-[3/3.6] rounded-xl overflow-hidden shadow">
            <img
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80"
              alt="Founder Actress Sneha"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-8 space-y-4">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Wrap Yourself In Timeless Elegance With Us</h2>
            <p className="text-sm text-[#4A3B37] leading-relaxed">
              Snehalayaa represents more than just sarees; it celebrates the art of crafting one&apos;s personality. At Snehalayaa Silks, we understand this art like no one else.
            </p>
            <p className="text-sm text-[#4A3B37] leading-relaxed">
              Our commitment to customer satisfaction ensures we deliver sarees of exceptional quality, beauty, and luxury. Each piece showcases the impeccable craftsmanship of our weavers, bringing each saree to life.
            </p>
            <div className="pt-2">
              <div className="font-serif italic text-3xl text-[#2B1B17]">Sneha..</div>
              <div className="text-xs text-[#5A1019] font-medium mt-1">Founder of Snehalayaa Silks - Actress Sneha.</div>
            </div>
          </div>
        </div>
      </section>

      {/* 18. STORE LOCATORS */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              city: 'Demo Flagship — Demo Nagar',
              address: '12, Demo Street, Demo Nagar, Demo City 600001 (abx.address.detail@gmail.com)',
              phone: '+91 90000 00000',
              img: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
            },
            {
              city: 'Demo Boutique — Demo Puram',
              address: '45, Demo Avenue, Demo Puram, Demo City 641002 (abx.address.detail@gmail.com)',
              phone: '+91 90000 00001',
              img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
            },
          ].map((store) => (
            <div key={store.city} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#E6DAC8]/60">
              <div className="h-60 overflow-hidden">
                <img src={store.img} alt={store.city} className="w-full h-full object-cover" />
              </div>
              <div className="p-5 space-y-1.5">
                <h3 className="font-serif text-2xl text-[#2B1B17]">{store.city}</h3>
                <p className="text-xs text-[#6E5A56] flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#5A1019] shrink-0" /> {store.address}
                </p>
                <p className="text-xs text-[#5A1019] font-medium flex items-center gap-1.5">
                  <Phone size={13} /> Call: {store.phone}
                </p>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(store.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A1019] pt-1 hover:underline"
                >
                  Get Direction <ArrowRight size={13} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 19. LATEST STORIES */}
      <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pb-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-[10px] tracking-[0.22em] text-[#9E782D] uppercase">THE SNEHALAYAA CHRONICLE</div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Latest Stories</h2>
          </div>
          <Link to="/blogs" className="text-xs font-semibold text-[#5A1019] hover:underline">
            View all stories
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {blogs.slice(0, 5).map((blog) => (
            <Link
              key={blog._id}
              to={`/blogs/${blog.slug}`}
              className="bg-white rounded-xl overflow-hidden border border-[#E6DAC8]/60 hover:shadow-md transition group flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={resolveImageUrl(blog.image)}
                  alt={blog.title}
                  onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3.5 flex-1 flex flex-col">
                <div className="text-[10px] text-gray-400">{blog.publishedDate}</div>
                <h3 className="font-serif text-base leading-snug text-[#2B1B17] mt-1 line-clamp-3 group-hover:text-[#5A1019]">
                  {blog.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 20. FEATURED CUSTOMER REVIEWS (4.5★ & ABOVE) */}
      {featuredReviews.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-10">
          <div className="text-center mb-8">
            <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">LOVED BY OUR PATRONS</div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#5A1019] mt-1">Customer Reviews</h2>
            <p className="text-xs sm:text-sm text-[#6E5A56] mt-1">
              Verified 4.5★ &amp; above stories and saree looks shared by our customers
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredReviews.slice(0, 6).map((rev) => (
              <div key={rev._id} className="bg-white rounded-2xl overflow-hidden border border-[#E6DAC8] shadow-sm flex flex-col">
                {rev.photoUrl && (
                  <div className="h-56 overflow-hidden bg-[#FAF7F2]">
                    <img
                      src={resolveImageUrl(rev.photoUrl)}
                      alt={rev.customerName}
                      onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5A1019] bg-[#FAF1E4] px-2.5 py-1 rounded-full">
                        <Star size={12} className="text-[#C59B49]" fill="#C59B49" /> {rev.rating} ★
                      </span>
                      {rev.product?.name && (
                        <Link to={`/products/${rev.product.slug}`} className="text-[11px] text-[#9E782D] hover:underline truncate max-w-[180px]">
                          {rev.product.name}
                        </Link>
                      )}
                    </div>
                    <p className="font-serif italic text-lg text-[#2B1B17] leading-relaxed line-clamp-3">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#5A1019] pt-2 border-t border-[#F4ECE1]">
                    {rev.customerName} {rev.city ? `· ${rev.city}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
