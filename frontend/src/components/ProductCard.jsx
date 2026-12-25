import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';
import { KolamCorner, KolamMandala } from './KolamDecor';

const SHAPE_STYLES = {
  classic: {
    outer: 'rounded-xl border border-[#DFC07B]/50 bg-[#F4ECE1]',
    inner: 'rounded-xl',
  },
  temple_arch: {
    outer: 'rounded-t-[130px] rounded-b-xl border-2 border-[#C59B49] p-1.5 bg-[#FAF3E6] shadow-md',
    inner: 'rounded-t-[122px] rounded-b-lg',
  },
  kolam_frame: {
    outer: 'rounded-xl border-2 border-[#C59B49] p-1.5 bg-[#FAF3E6] ring-1 ring-[#5A1019]/15 shadow-sm',
    inner: 'rounded-lg border border-[#DFC07B]/60',
  },
  scallop_oval: {
    outer: 'rounded-[46px] border-2 border-[#DFC07B] bg-[#F4ECE1] shadow-md',
    inner: 'rounded-[44px]',
  },
  polaroid_editorial: {
    outer: 'rounded-lg p-2.5 bg-white border border-[#DFC07B]/80 shadow-md',
    inner: 'rounded',
  },
};

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, formatPrice, getEffectivePrice, siteConfig } = useStore();

  const liked = isWishlisted(product._id);
  const effectivePrice = getEffectivePrice(product);
  const styleKey =
    product.cardStyle && product.cardStyle !== 'inherit'
      ? product.cardStyle
      : siteConfig?.defaultProductCardStyle || 'classic';
  const shape = SHAPE_STYLES[styleKey] || SHAPE_STYLES.classic;

  if (styleKey === 'pop_out') {
    const bg = product.cardBgColor || '#5A1019';
    return (
      <div className="group flex flex-col pt-6">
        <div
          className="relative aspect-[3/4] rounded-2xl shadow-md"
          style={{ backgroundColor: bg }}
        >
          {/* Mandala watermark & thin white/gold inner border */}
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
            <KolamMandala className="w-56 h-56 -right-10 -bottom-10 absolute opacity-15" />
          </div>
          <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-white/75 z-10" />

          {/* Pop-out Model Image extending above the top edge */}
          <Link to={`/products/${product.slug}`} className="block absolute inset-x-3 bottom-0 -top-6 z-10 overflow-hidden rounded-t-xl">
            <img
              src={resolveImageUrl(product.images?.[0])}
              alt={product.name}
              onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
              className={`w-full h-full object-cover object-top transition-all duration-500 ${
                product.images?.length > 1 ? 'group-hover:opacity-0' : 'group-hover:scale-105'
              }`}
            />
            {product.images?.length > 1 && (
              <img
                src={resolveImageUrl(product.images[1])}
                alt={`${product.name} alternate view`}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
              />
            )}
          </Link>

          {/* Top-Right Wishlist & Bag */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 z-20">
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition ${
                liked ? 'bg-[#5A1019] text-white' : 'bg-white/95 text-[#5A1019] hover:bg-[#5A1019] hover:text-white'
              }`}
              aria-label="Toggle Wishlist"
            >
              <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => addToCart(product, 1, true)}
              className="w-8 h-8 rounded-full bg-white/95 text-[#5A1019] hover:bg-[#5A1019] hover:text-white flex items-center justify-center shadow-md transition"
              aria-label="Add to Cart"
            >
              <ShoppingBag size={15} />
            </button>
          </div>
        </div>

        <Link to={`/products/${product.slug}`} className="pt-3 flex-1 flex flex-col">
          <span className="text-[11px] font-medium text-[#9E782D] uppercase tracking-wider">
            {product.weave || 'Kanjivaram'}
          </span>
          <h3 className="font-serif text-[17px] leading-snug text-[#2B1B17] mt-0.5 line-clamp-2 group-hover:text-[#5A1019] transition">
            {product.name}
          </h3>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-sm font-semibold text-[#2B1B17]">{formatPrice(effectivePrice)}</span>
            {product.discountPercent > 0 && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
            )}
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div className="group flex flex-col">
      {/* Image Box */}
      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F4ECE1] shadow-sm border border-[#DFC07B]/40">
        <Link to={`/products/${product.slug}`} className="block w-full h-full relative">
          <img
            src={resolveImageUrl(product.images?.[0])}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_SAREE_SVG;
            }}
            className={`w-full h-full object-cover object-top transition-all duration-500 ${
              product.images?.length > 1 ? 'group-hover:opacity-0' : 'group-hover:scale-105'
            }`}
          />
          {product.images?.length > 1 && (
            <img
              src={resolveImageUrl(product.images[1])}
              alt={`${product.name} alternate view`}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_SAREE_SVG;
              }}
              className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
          )}
        </Link>
        {/* Golden Kolam Corners */}
        <KolamCorner className="absolute top-1.5 left-1.5 w-7 h-7 opacity-80" />
        <KolamCorner className="absolute bottom-1.5 right-1.5 w-7 h-7 rotate-180 opacity-65" />

        {/* Top-Right Wishlist & Bag buttons */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition ${
              liked ? 'bg-[#5A1019] text-white' : 'bg-white/95 text-[#5A1019] hover:bg-[#5A1019] hover:text-white'
            }`}
            aria-label="Toggle Wishlist"
          >
            <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, 1, true)}
            className="w-8 h-8 rounded-full bg-white/95 text-[#5A1019] hover:bg-[#5A1019] hover:text-white flex items-center justify-center shadow-md transition"
            aria-label="Add to Cart"
          >
            <ShoppingBag size={15} />
          </button>
        </div>

        {/* Bottom-Left Badges */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
          {product.isNewArrival && (
            <span className="bg-[#2B1B17]/85 text-white text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded">
              NEW
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="bg-[#5A1019] text-[#DFC07B] text-[10px] font-semibold px-2 py-0.5 rounded">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Hover Find Similar Pill */}
        <button
          type="button"
          onClick={() =>
            navigate(`/collections/all?hex=${encodeURIComponent(product.colorHex || '#5A1019')}&weave=${encodeURIComponent(product.weave || '')}`)
          }
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 backdrop-blur-sm text-[#2B1B17] text-xs font-medium py-2 px-3 rounded-lg shadow-md flex items-center justify-between"
        >
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: product.colorHex || '#C59B49' }} />
            Find Similar
          </span>
          <Sparkles size={14} className="text-[#5A1019]" />
        </button>
      </div>

      {/* Info */}
      <Link to={`/products/${product.slug}`} className="pt-3 flex-1 flex flex-col">
        <span className="text-[11px] font-medium text-[#9E782D] uppercase tracking-wider">
          {product.weave || 'Kanjivaram'}
        </span>
        <h3 className="font-serif text-[17px] leading-snug text-[#2B1B17] mt-0.5 line-clamp-2 group-hover:text-[#5A1019] transition">
          {product.name}
        </h3>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-sm font-semibold text-[#2B1B17]">{formatPrice(effectivePrice)}</span>
          {product.discountPercent > 0 && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
      </Link>
    </div>
  );
}
