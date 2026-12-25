import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { api, resolveImageUrl, uploadImageFile } from '../api/client';

const SECTIONS = [
  { key: 'hero', label: 'Hero Carousel Slides' },
  { key: 'fest_weave', label: 'Shop the Fest by Weave' },
  { key: 'sale_banner', label: 'Sale is Live Banner' },
  { key: 'raagam', label: 'Raagam Promotional Slider' },
  { key: 'promo_popup', label: 'Initial Promo Popup' },
  { key: 'announcement', label: 'Top Announcement Marquee' },
  { key: 'occasion', label: 'Shop by Occasion Cards' },
  { key: 'shop_the_look', label: 'Shop the Look Cards' },
  { key: 'instagram', label: 'Instagram Reels Strip' },
];

const EMPTY_BANNER = {
  section: 'hero',
  title: '',
  subtitle: '',
  badgeText: '',
  ctaText: 'SHOP NOW',
  ctaLink: '/collections/all',
  imageUrl: '',
  order: 1,
  isActive: true,
};

export default function BannersTab() {
  const [banners, setBanners] = useState([]);
  const [activeSec, setActiveSec] = useState('hero');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [uploading, setUploading] = useState(false);

  const load = () => api.get('/banners?all=true').then((res) => setBanners(res.data || []));
  useEffect(() => { load(); }, []);

  const filtered = banners.filter((b) => b.section === activeSec);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BANNER, section: activeSec, order: filtered.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b._id);
    setForm({ ...EMPTY_BANNER, ...b });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editingId) await api.put(`/banners/${editingId}`, form);
    else await api.post('/banners', form);
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this banner/slide?')) return;
    await api.delete(`/banners/${id}`);
    load();
  };

  const toggleActive = async (b) => {
    await api.put(`/banners/${b._id}`, { isActive: !b.isActive });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">Carousel &amp; Banner CMS</h1>
          <p className="text-xs text-gray-500">Update hero carousel images, fest sliders, promo popup, and storefront banners anytime</p>
        </div>
        <button onClick={openNew} className="px-4 py-2.5 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus size={15} /> Add Slide / Banner
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveSec(s.key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
              activeSec === s.key ? 'bg-[#5A1019] text-white border-[#5A1019]' : 'bg-white text-[#2B1B17] border-[#E6DAC8]'
            }`}
          >
            {s.label} ({banners.filter((b) => b.section === s.key).length})
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((b) => (
          <div key={b._id} className="bg-white rounded-2xl overflow-hidden border border-[#E6DAC8] shadow-xs flex flex-col">
            {b.imageUrl && (
              <div className="h-44 bg-[#420A11] relative">
                <img src={resolveImageUrl(b.imageUrl)} alt={b.title} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 left-2.5 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded">
                  Order #{b.order}
                </span>
                <button
                  onClick={() => toggleActive(b)}
                  className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    b.isActive ? 'bg-emerald-500 text-white' : 'bg-gray-300 text-gray-700'
                  }`}
                >
                  {b.isActive ? 'Active' : 'Hidden'}
                </button>
              </div>
            )}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-serif text-xl text-[#2B1B17]">{b.title || '(No Title)'}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{b.subtitle}</p>
                <div className="text-[11px] text-[#9E782D] mt-1">CTA: {b.ctaText} → {b.ctaLink}</div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button onClick={() => openEdit(b)} className="px-3 py-1.5 rounded border text-xs font-semibold text-[#5A1019] flex items-center gap-1">
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => handleDelete(b._id)} className="px-3 py-1.5 rounded border border-red-200 text-xs font-semibold text-red-600 flex items-center gap-1">
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-2xl text-[#5A1019]">{editingId ? 'Edit Banner / Slide' : 'Add Banner / Slide'}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Section</label>
                  <select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white">
                    {SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Order</label>
                  <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold">Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold">Subtitle</label>
                <textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-semibold">Badge Text</label>
                  <input value={form.badgeText} onChange={(e) => setForm({ ...form, badgeText: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Button Text</label>
                  <input value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Link URL</label>
                  <input value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border space-y-2">
                <label className="font-semibold block">Carousel / Banner Image</label>
                <div className="flex gap-2">
                  <label className="px-3 py-2 rounded-lg bg-[#5A1019] text-white cursor-pointer flex items-center gap-1.5">
                    <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploading(true);
                        try {
                          const url = await uploadImageFile(f);
                          setForm({ ...form, imageUrl: url });
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                  <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="Or paste image URL" className="flex-1 border rounded-lg px-3 py-2 bg-white" />
                </div>
                {form.imageUrl && (
                  <img src={resolveImageUrl(form.imageUrl)} alt="Preview" className="h-28 w-full object-cover rounded-lg border" />
                )}
              </div>

              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-[#5A1019]" />
                <span>Active on Storefront</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#5A1019] text-white font-semibold">Save Banner</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
