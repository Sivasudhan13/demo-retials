import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Star, Upload, CheckCircle2, Camera } from 'lucide-react';
import { api, FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';
import { useStore } from '../context/StoreContext';

const RATING_OPTIONS = [5, 4.5, 4, 3.5, 3, 2, 1];

export default function FeedbackPage() {
  const { token } = useParams();
  const { formatPrice } = useStore();

  const [order, setOrder] = useState(null);
  const [reviewedIds, setReviewedIds] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [city, setCity] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/feedback/${token}`)
      .then((res) => {
        setOrder(res.data.order);
        setCity(res.data.order?.customerInfo?.city || '');
        const doneIds = (res.data.existingReviews || []).map((r) => String(r.product));
        setReviewedIds(doneIds);
        const firstUnreviewed = res.data.order?.items?.find((it) => !doneIds.includes(String(it.product?._id || it.product)));
        setSelectedItem(firstUnreviewed || res.data.order?.items?.[0] || null);
      })
      .catch(() => setError('This feedback link is invalid or has expired.'));
  }, [token]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload/customer', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPhotoUrl(res.data.url);
    } catch {
      alert('Failed to upload photo. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      const prodId = selectedItem.product?._id || selectedItem.product;
      await api.post('/reviews', {
        feedbackToken: token,
        productId: prodId,
        customerName: order.customerInfo.fullName,
        city,
        rating,
        comment,
        photoUrl,
      });
      setReviewedIds((prev) => [...prev, String(prodId)]);
      setComment('');
      setPhotoUrl('');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#5A1019]">{error}</h1>
        <Link to="/" className="inline-block px-6 py-2.5 rounded-md bg-[#5A1019] text-white text-xs font-semibold">
          Visit Snehalayaa Silks
        </Link>
      </div>
    );
  }

  if (!order) {
    return <div className="max-w-xl mx-auto px-6 py-20 text-center font-serif text-2xl">Loading your order bill...</div>;
  }

  const activeProdId = String(selectedItem?.product?._id || selectedItem?.product || '');
  const isAlreadyReviewed = reviewedIds.includes(activeProdId);

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-12 space-y-8">
      {/* Header & Bill Summary */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6DAC8] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DAC8] pb-4">
          <div>
            <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">SNEHALAYAA SILKS • PURCHASE FEEDBACK</div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#5A1019] mt-1">
              Thank you, {order.customerInfo?.fullName}!
            </h1>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold text-[#2B1B17]">Order #{order.orderNumber}</div>
            <div className="text-gray-500">Total Paid: <strong>{formatPrice(order.total)}</strong></div>
          </div>
        </div>

        <p className="text-xs text-[#6E5A56]">
          Select the saree you purchased below, rate your experience, and upload a photo wearing your saree! High-rated reviews (4.5★ &amp; above) are featured on our homepage.
        </p>

        {/* Purchased Products Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {order.items.map((item, idx) => {
            const pid = String(item.product?._id || item.product);
            const done = reviewedIds.includes(pid);
            const isSelected = activeProdId === pid;
            return (
              <button
                type="button"
                key={idx}
                onClick={() => setSelectedItem(item)}
                className={`p-3 rounded-xl border text-left flex items-center gap-3 transition ${
                  isSelected ? 'border-[#5A1019] bg-[#FAF1E4]' : 'border-gray-200 hover:bg-[#FAF7F2]'
                }`}
              >
                <img
                  src={resolveImageUrl(item.image || item.product?.images?.[0])}
                  alt={item.name}
                  onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                  className="w-14 h-16 object-cover rounded-lg bg-white shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#2B1B17] line-clamp-2">{item.name}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{formatPrice(item.price)} × {item.quantity}</div>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 mt-1">
                      <CheckCircle2 size={12} /> Feedback Submitted
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Form */}
      {selectedItem && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6DAC8] shadow-sm">
          {isAlreadyReviewed ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 size={46} className="text-emerald-600 mx-auto" />
              <h2 className="font-serif text-3xl text-[#5A1019]">Thank you for your lovely review!</h2>
              <p className="text-xs text-[#6E5A56]">
                Your feedback and photo for <strong>{selectedItem.name}</strong> are now live on the product page.
              </p>
              <Link
                to={`/products/${selectedItem.product?.slug || ''}`}
                className="inline-block mt-2 px-6 py-2.5 rounded-lg bg-[#5A1019] text-white text-xs font-semibold"
              >
                View Product &amp; Your Review
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-serif text-2xl text-[#2B1B17]">
                Share Your Experience for <span className="text-[#5A1019]">{selectedItem.name}</span>
              </h2>

              {/* Star Rating */}
              <div>
                <label className="text-xs font-semibold text-[#2B1B17] block mb-2">Your Rating *</label>
                <div className="flex flex-wrap gap-2">
                  {RATING_OPTIONS.map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setRating(val)}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition ${
                        rating === val
                          ? 'bg-[#5A1019] text-white border-[#5A1019]'
                          : 'bg-[#FAF7F2] text-[#2B1B17] border-[#E6DAC8]'
                      }`}
                    >
                      <Star size={13} className="text-[#DFC07B]" fill="#DFC07B" />
                      <span>{val}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* City */}
              <div>
                <label className="text-xs font-semibold text-[#2B1B17] block mb-1.5">Your City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Chennai"
                  className="w-full max-w-xs border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A1019]"
                />
              </div>

              {/* Comment */}
              <div>
                <label className="text-xs font-semibold text-[#2B1B17] block mb-1.5">Your Review *</label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How did the saree feel, drape, and look?"
                  className="w-full border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A1019]"
                />
              </div>

              {/* Upload Photo Wearing the Saree */}
              <div>
                <label className="text-xs font-semibold text-[#2B1B17] block mb-2">
                  Upload Your Photo Wearing the Saree
                </label>
                <label className="border-2 border-dashed border-[#C59B49] bg-[#FAF7F2] rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-[#F4ECE1] transition">
                  {photoUrl ? (
                    <img src={resolveImageUrl(photoUrl)} alt="Uploaded saree look" className="max-h-56 rounded-xl object-cover mb-2 shadow" />
                  ) : (
                    <Camera size={32} className="text-[#5A1019] mb-2" />
                  )}
                  <span className="text-xs font-semibold text-[#5A1019] flex items-center gap-1.5">
                    <Upload size={14} /> {uploading ? 'Uploading photo...' : photoUrl ? 'Change Photo' : 'Click to Upload Photo'}
                  </span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || uploading}
                className="w-full py-3.5 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-sm font-semibold transition disabled:opacity-50"
              >
                {submitting ? 'Submitting Review...' : 'Submit Review & Photo'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
