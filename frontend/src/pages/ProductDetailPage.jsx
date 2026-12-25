import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Share2, ShoppingBag, ChevronLeft, ChevronRight, MapPin, MessageCircle, Layers, Star } from 'lucide-react';
import { api, FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, formatPrice, getEffectivePrice } = useStore();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviewsData, setReviewsData] = useState({ reviews: [], count: 0, avgRating: 0 });
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [pincode, setPincode] = useState('600118');
  const [editingPin, setEditingPin] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    api.get(`/products/${slug}`).then((res) => {
      setProduct(res.data.product);
      setSimilar(res.data.similar || []);
      setImgIdx(0);
      setQty(1);
      if (res.data.product?._id) {
        api.get(`/reviews/product/${res.data.product._id}`).then((r) => setReviewsData(r.data)).catch(() => {});
      }
    }).catch(() => {});
  }, [slug]);

  if (!product) {
    return (
      <div className="max-w-[1300px] mx-auto px-6 py-20 text-center font-serif text-2xl">
        Loading saree details...
      </div>
    );
  }

  const images = product.images?.length ? product.images : [FALLBACK_SAREE_SVG];
  const liked = isWishlisted(product._id);
  const effectivePrice = getEffectivePrice(product);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="text-xs text-[#6E5A56] mb-6 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[#5A1019]">Home</Link>
        <span>/</span>
        <Link to={`/collections/${product.categorySlug || 'silk'}`} className="hover:text-[#5A1019] capitalize">
          {product.category?.name || 'Sarees'}
        </Link>
        <span>/</span>
        <span className="text-[#2B1B17] font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Gallery (Horizontal thumbnails below on mobile, vertical strip on sm+) */}
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
          <div className="flex sm:flex-col gap-2.5 sm:gap-3 sm:w-20 shrink-0 overflow-x-auto no-scrollbar">
            {images.map((im, i) => (
              <button
                key={i}
                onClick={() => setImgIdx(i)}
                className={`w-16 sm:w-full aspect-[3/4] shrink-0 rounded-lg overflow-hidden border-2 transition ${
                  imgIdx === i ? 'border-[#5A1019]' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={resolveImageUrl(im)}
                  alt={`${product.name} ${i + 1}`}
                  onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>

          <div className="flex-1 relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#F4ECE1]">
            <img
              src={resolveImageUrl(images[imgIdx])}
              alt={product.name}
              onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() =>
                navigate(`/collections/all?hex=${encodeURIComponent(product.colorHex || '#5A1019')}`)
              }
              className="absolute top-3 right-3 bg-white/95 px-3 py-2 rounded-lg shadow text-[11px] font-semibold flex flex-col items-center gap-1 text-[#2B1B17]"
            >
              <Layers size={15} className="text-[#5A1019]" />
              <span>View Similar</span>
            </button>

            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImgIdx((imgIdx - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => setImgIdx((imgIdx + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right Details */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#2B1B17] leading-tight">{product.name}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-gray-500">Item code: {product.itemCode}</span>
                {reviewsData.count > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A1019] bg-[#FAF1E4] px-2.5 py-0.5 rounded-full">
                    <Star size={12} className="text-[#C59B49]" fill="#C59B49" />
                    {reviewsData.avgRating} ({reviewsData.count} {reviewsData.count === 1 ? 'review' : 'reviews'})
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-white"
              >
                <Share2 size={16} />
              </button>
              <button
                onClick={() => toggleWishlist(product)}
                className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
                  liked ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'border-gray-200 hover:bg-white'
                }`}
              >
                <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <p className={`text-sm text-[#4A3B37] leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
            {product.description}
          </p>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-semibold text-[#5A1019] underline"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>

          <div className="flex items-center justify-between pt-2">
            <div>
              <div className="text-3xl font-bold text-[#2B1B17]">{formatPrice(effectivePrice)}</div>
              <div className="text-[11px] text-gray-500">(inclusive of all taxes)</div>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center border rounded-lg bg-white">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3.5 py-2 text-sm">−</button>
                <span className="px-3 text-sm font-semibold">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock || 1, qty + 1))} className="px-3.5 py-2 text-sm">+</button>
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Only {product.stock} in stock</div>
            </div>
          </div>

          {/* Pills */}
          <div className="flex flex-wrap gap-2">
            {product.stock <= 2 && (
              <span className="px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                ● Only {product.stock} in stock
              </span>
            )}
            <span className="px-3.5 py-1.5 rounded-full bg-[#FAF1E4] border border-[#E6DAC8] text-xs font-medium">
              {product.size || 'Free Size'}
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-[#FAF1E4] border border-[#E6DAC8] text-xs font-medium">
              {product.weave} • {product.typeOfWork}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              disabled={product.stock === 0}
              onClick={() => addToCart(product, qty, true)}
              className="py-3.5 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <ShoppingBag size={17} /> Add to Cart
            </button>
            <button
              disabled={product.stock === 0}
              onClick={() => {
                addToCart(product, qty, false);
                navigate('/checkout');
              }}
              className="py-3.5 rounded-lg border border-gray-300 bg-white hover:bg-[#FAF7F2] text-[#2B1B17] text-sm font-semibold transition disabled:opacity-50"
            >
              Buy It Now
            </button>
          </div>

          {/* Pincode Delivery Box */}
          <div className="border border-[#E6DAC8] rounded-xl bg-[#FAF1E4]/50 divide-y divide-[#E6DAC8]">
            <div className="p-3.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <MapPin size={15} className="text-[#5A1019]" />
                {editingPin ? (
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    onBlur={() => setEditingPin(false)}
                    className="border rounded px-2 py-1 w-24 bg-white"
                    autoFocus
                  />
                ) : (
                  <span className="font-semibold">{pincode}</span>
                )}
              </div>
              <button onClick={() => setEditingPin(!editingPin)} className="text-[#5A1019] font-semibold">
                {editingPin ? 'Save' : 'Change'}
              </button>
            </div>
            <div className="p-3.5 text-xs text-[#2B1B17]">
              Standard Delivery by <span className="font-semibold underline">5–7 Business Days</span>
            </div>
            <div className="p-3.5 flex items-center gap-2 text-xs">
              <MessageCircle size={15} className="text-emerald-600" />
              <span>Need it by a specific date?</span>
              <a href="https://wa.me/919994511555" target="_blank" rel="noreferrer" className="text-[#5A1019] underline font-semibold">
                Chat with us
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Saree Photos */}
      <section className="mt-16 pt-10 border-t border-[#E6DAC8]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-3xl text-[#2B1B17]">Customer Reviews &amp; Photos</h2>
            {reviewsData.count > 0 && (
              <p className="text-xs text-[#6E5A56] mt-1">
                Rated <strong>{reviewsData.avgRating} / 5</strong> based on {reviewsData.count} verified customer {reviewsData.count === 1 ? 'review' : 'reviews'}
              </p>
            )}
          </div>
        </div>

        {reviewsData.reviews.length === 0 ? (
          <p className="text-xs text-gray-500 bg-white rounded-xl p-6 border border-[#E6DAC8]">
            No customer reviews yet for this saree.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {reviewsData.reviews.map((rev) => (
              <div key={rev._id} className="bg-white rounded-2xl p-5 border border-[#E6DAC8] space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[#2B1B17]">{rev.customerName}</div>
                    {rev.city && <div className="text-[11px] text-gray-400">{rev.city}</div>}
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF1E4] text-xs font-bold text-[#5A1019]">
                    <Star size={12} className="text-[#C59B49]" fill="#C59B49" /> {rev.rating}
                  </span>
                </div>
                <p className="text-xs text-[#4A3B37] leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                {rev.photoUrl && (
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E6DAC8]">
                    <img
                      src={resolveImageUrl(rev.photoUrl)}
                      alt={`${rev.customerName} wearing ${product.name}`}
                      onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Similar Items */}
      {similar.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E6DAC8]">
          <h2 className="font-serif text-3xl text-[#2B1B17] mb-6">Similar Items</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {similar.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Add to Cart / Buy Now Bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E6DAC8] px-3 py-2.5 flex items-center gap-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <button
          disabled={product.stock === 0}
          onClick={() => addToCart(product, qty, true)}
          className="flex-1 py-3 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <ShoppingBag size={14} /> Add to Cart
        </button>
        <button
          disabled={product.stock === 0}
          onClick={() => {
            addToCart(product, qty, false);
            navigate('/checkout');
          }}
          className="flex-1 py-3 rounded-lg border border-[#5A1019] text-[#5A1019] text-xs font-semibold disabled:opacity-50"
        >
          Buy It Now
        </button>
      </div>
    </div>
  );
}
