import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-8 py-14 min-h-[55vh]">
      <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">YOUR PERSONAL VAULT</div>
      {wishlist.length === 0 ? (
        <div className="mt-4 space-y-4 max-w-md">
          <h1 className="font-serif text-4xl text-[#5A1019]">Your wishlist is empty</h1>
          <p className="text-sm text-[#6E5A56]">
            Explore our collections and tap the heart on any saree to keep it safe here.
          </p>
          <Link
            to="/collections/all"
            className="inline-block px-6 py-3 rounded-md border border-[#5A1019] text-[#5A1019] hover:bg-[#5A1019] hover:text-white text-xs font-semibold transition"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <h1 className="font-serif text-4xl text-[#5A1019] mt-2 mb-8">Saved Sarees ({wishlist.length})</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {wishlist.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
