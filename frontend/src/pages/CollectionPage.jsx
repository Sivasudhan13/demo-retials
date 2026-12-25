import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, Sparkles, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

const FILTER_SECTIONS = [
  { key: 'occasion', label: 'Occasion', options: ['Bridal & Muhurtham', 'Wedding Guest', 'Festival', 'Party', 'Everyday / Office'] },
  { key: 'weave', label: 'Fabric/Material', options: ['Kanjivaram', 'Banarasi', 'Dola Silk', 'Semi Mysore Silk', 'Linen', 'Tussar Silk', 'Cotton Silk', 'Chanderi'] },
  { key: 'pattern', label: 'Pattern', options: ['Zari Woven', 'Checks', 'Meenakari Floral', 'Temple Border', 'Botanical Print', 'Stripes', 'Ombre Butti'] },
  { key: 'typeOfWork', label: 'Type of Work', options: ['Pure Zari', 'Korvai Zari', 'Meenakari Zari', 'Printed Zari', 'Zari Border', 'Madhubani Art'] },
  { key: 'colorFamily', label: 'Color', options: ['Red', 'Pink', 'Blue', 'Green', 'Yellow', 'Gold', 'Purple', 'Beige', 'Orange', 'White', 'Black'] },
  { key: 'productType', label: 'Product type', options: ['Saree', 'Salwar Suit'] },
];

export default function CollectionPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [openAccordions, setOpenAccordions] = useState({ occasion: true, weave: true, colorFamily: true });

  const page = Number(searchParams.get('page') || 1);
  const sort = searchParams.get('sort') || 'recommended';
  const onlyNew = searchParams.get('isNewArrival') === 'true';
  const onSale = searchParams.get('onSale') === 'true';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams(searchParams);
        if (slug && slug !== 'all') params.set('category', slug);
        params.set('limit', '12');
        const res = await api.get(`/products?${params.toString()}`);
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
        setPages(res.data.pages || 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [slug, searchParams]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || next.get(key) === val) {
      next.delete(key);
    } else {
      next.set(key, val);
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const titleMap = {
    all: 'All Heritage Collections',
    'new-arrival': 'Just Arrived — New Sarees',
    'fairy-saree-fest': 'The Great Fairy Saree Fest',
    'maharani-bridal-collection': 'Maharani - Exclusive Bridal Sarees',
    silk: 'Pure Silk Sarees',
    cotton: 'Handloom Cotton Sarees',
    'silk-cotton': 'Silk Cotton Sarees',
    'tussar-saree': 'Tussar Silk Sarees',
    'linen-sarees': 'Lightweight Linen Sarees',
    fancy: 'Fancy & Festive Sarees',
    designer: 'Designer Sarees',
    'salwar-suit': 'Salwar Suits',
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="text-xs text-[#6E5A56] mb-4 flex items-center gap-1.5">
        <Link to="/" className="hover:text-[#5A1019]">Home</Link>
        <span>/</span>
        <span>Collections</span>
        <span>/</span>
        <span className="text-[#2B1B17] font-medium uppercase">{titleMap[slug] || slug}</span>
      </div>

      {/* Fest Banner if fairy-saree-fest */}
      {slug === 'fairy-saree-fest' && (
        <div className="mb-8 bg-[#FAF3E8] border-y-8 border-[#8B1A24] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow">
          <div className="w-28 h-28 rounded-full bg-[#5A1019] border-2 border-[#C59B49] flex flex-col items-center justify-center text-[#DFC07B] text-center shrink-0">
            <span className="text-[8px] uppercase">The Great</span>
            <span className="font-serif text-lg font-bold leading-tight">Fairy Saree</span>
            <span className="text-[9px] uppercase">FEST</span>
          </div>
          <div className="text-center md:text-left">
            <span className="bg-[#5A1019] text-white text-[10px] px-3 py-0.5 rounded-full">Sale is Live</span>
            <div className="font-serif text-3xl text-[#8B1A24] font-bold mt-2">
              Buy 2 Get 10% Off &nbsp;|&nbsp; Buy 3 Get 20% Off
            </div>
            <p className="text-xs text-[#6E5A56] mt-1">16TH DEC TO 31 DEC 2026 • Automatically applied in cart</p>
          </div>
        </div>
      )}

      <h1 className="font-serif text-3xl sm:text-4xl text-[#2B1B17] mb-6">
        {titleMap[slug] || slug?.replace(/-/g, ' ')}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-[#FAF1E4] border border-[#E6DAC8] rounded-xl p-5 sticky top-32 space-y-1">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DAC8]">
              <h2 className="font-serif text-2xl text-[#2B1B17]">Filters</h2>
              {Array.from(searchParams.keys()).length > 0 && (
                <button
                  onClick={() => setSearchParams({})}
                  className="text-xs text-[#5A1019] font-semibold hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {FILTER_SECTIONS.map((sec) => {
              const isOpen = !!openAccordions[sec.key];
              const activeVal = searchParams.get(sec.key);
              return (
                <div key={sec.key} className="border-b border-[#E6DAC8]/70 py-3">
                  <button
                    onClick={() => setOpenAccordions((p) => ({ ...p, [sec.key]: !p[sec.key] }))}
                    className="w-full flex items-center justify-between text-xs font-semibold text-[#2B1B17]"
                  >
                    <span>{sec.label}</span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {isOpen && (
                    <div className="mt-2.5 space-y-1.5">
                      {sec.options.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-xs text-[#4A3B37] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeVal === opt}
                            onChange={() => updateParam(sec.key, opt)}
                            className="accent-[#5A1019] rounded"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Grid */}
        <div className="lg:col-span-9 space-y-6">
          {/* Quick Filters & Sort Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-[#6E5A56]">Quick filters:</span>
              <button
                onClick={() => updateParam('isNewArrival', 'true')}
                className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition ${
                  onlyNew ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white text-[#2B1B17] border-gray-200'
                }`}
              >
                <Sparkles size={13} /> New
              </button>
              <button
                onClick={() => updateParam('onSale', 'true')}
                className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition ${
                  onSale ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white text-[#2B1B17] border-gray-200'
                }`}
              >
                <Tag size={13} /> On Sale
              </button>
              <span className="text-xs text-gray-500 ml-2">{total} sarees</span>
            </div>

            <select
              value={sort}
              onChange={(e) => {
                const next = new URLSearchParams(searchParams);
                next.set('sort', e.target.value);
                setSearchParams(next);
              }}
              className="border border-gray-200 bg-white rounded-lg px-3.5 py-2 text-xs font-medium text-[#2B1B17] focus:outline-none"
            >
              <option value="recommended">Sort By : Recommended</option>
              <option value="newest">Sort By : Newest</option>
              <option value="price-asc">Price : Low to High</option>
              <option value="price-desc">Price : High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-[#EFE5D6] animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border">
              <p className="font-serif text-2xl text-[#2B1B17]">No sarees match these filters</p>
              <button
                onClick={() => setSearchParams({})}
                className="mt-4 px-5 py-2 rounded-md bg-[#5A1019] text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
                className="px-3 py-1.5 rounded border bg-white text-xs disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              {[...Array(pages)].map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => updateParam('page', String(idx + 1))}
                  className={`w-8 h-8 rounded text-xs font-semibold ${
                    page === idx + 1 ? 'bg-[#5A1019] text-white' : 'bg-white border text-[#2B1B17]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                disabled={page >= pages}
                onClick={() => updateParam('page', String(page + 1))}
                className="px-3 py-1.5 rounded border bg-white text-xs disabled:opacity-40 flex items-center gap-1"
              >
                Next <ChevronRight size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
