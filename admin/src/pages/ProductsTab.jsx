import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, X } from 'lucide-react';
import { api, resolveImageUrl, uploadImageFile } from '../api/client';

const COLOR_FAMILIES = ['Red', 'Pink', 'Purple', 'Blue', 'Green', 'Yellow', 'Orange', 'Gold', 'Beige', 'White', 'Black'];
const OCCASIONS = ['Bridal & Muhurtham', 'Wedding Guest', 'Festival', 'Party', 'Everyday / Office'];

const EMPTY_FORM = {
  name: '',
  itemCode: '',
  description: '',
  price: '',
  discountPercent: 0,
  stock: 1,
  images: [],
  category: '',
  subCategory: '',
  weave: 'Kanjivaram',
  occasion: 'Festival',
  colorName: 'Maroon',
  colorFamily: 'Red',
  colorHex: '#6B121D',
  pattern: 'Zari Woven',
  typeOfWork: 'Pure Zari',
  productType: 'Saree',
  cardStyle: 'inherit',
  cardBgColor: '#5A1019',
  isNewArrival: true,
  isTrending: false,
  isSnehasPick: false,
  isFestEligible: false,
  isMaharani: false,
  isActive: true,
};

export default function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    const [pRes, cRes] = await Promise.all([
      api.get(`/products?limit=200&includeInactive=true&search=${encodeURIComponent(search)}&category=${encodeURIComponent(catFilter)}`),
      api.get('/categories?all=true'),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data || []);
  };

  useEffect(() => {
    loadData();
  }, [search, catFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      ...EMPTY_FORM,
      ...p,
      category: p.category?._id || p.category || '',
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    } catch {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
      } else {
        await api.post('/products', form);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    loadData();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">Products &amp; Classification</h1>
          <p className="text-xs text-gray-500">Add sarees, classify by weave, occasion, colour, and assign to homepage sections</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#420A11]"
        >
          <Plus size={15} /> Add New Saree
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 bg-white p-4 rounded-xl border border-[#E6DAC8]">
        <div className="flex-1 min-w-[220px] flex items-center gap-2 border rounded-lg px-3 py-2">
          <Search size={15} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, item code, weave..."
            className="w-full text-xs focus:outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-xs bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E6DAC8] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F2] border-b text-gray-600 uppercase text-[10px] tracking-wider">
            <tr>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Category / Weave</th>
              <th className="p-3.5">Color &amp; Occasion</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Placements</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-[#FAF7F2]/60">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img src={resolveImageUrl(p.images?.[0])} alt="" className="w-10 h-12 rounded object-cover bg-[#FAF7F2]" />
                    <div>
                      <div className="font-semibold text-[#2B1B17] max-w-[220px] truncate">{p.name}</div>
                      <div className="text-[11px] text-gray-400">{p.itemCode}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-medium">{p.category?.name || p.categorySlug}</div>
                  <div className="text-[11px] text-gray-500">{p.weave}</div>
                </td>
                <td className="p-3.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full border" style={{ backgroundColor: p.colorHex }} />
                    <span>{p.colorName}</span>
                  </div>
                  <div className="text-[11px] text-gray-500">{p.occasion}</div>
                </td>
                <td className="p-3.5 font-semibold">
                  ₹{p.price.toLocaleString('en-IN')}
                  {p.discountPercent > 0 && <span className="ml-1 text-[10px] text-emerald-700">(-{p.discountPercent}%)</span>}
                </td>
                <td className="p-3.5">{p.stock}</td>
                <td className="p-3.5">
                  <div className="flex flex-wrap gap-1 max-w-[180px]">
                    {p.isNewArrival && <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded text-[10px]">New</span>}
                    {p.isTrending && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded text-[10px]">Trending</span>}
                    {p.isSnehasPick && <span className="px-1.5 py-0.5 bg-pink-100 text-pink-800 rounded text-[10px]">Sneha&apos;s</span>}
                    {p.isFestEligible && <span className="px-1.5 py-0.5 bg-red-100 text-red-800 rounded text-[10px]">Fest</span>}
                    {p.isMaharani && <span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded text-[10px]">Maharani</span>}
                  </div>
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-gray-100 text-[#5A1019]"><Pencil size={14} /></button>
                  <button onClick={() => handleDelete(p._id)} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-2xl text-[#5A1019]">{editingId ? 'Edit Saree' : 'Add New Saree'}</h2>
              <button onClick={() => setModalOpen(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-semibold">Product Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Item Code *</label>
                  <input required value={form.itemCode} onChange={(e) => setForm({ ...form, itemCode: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div>
                <label className="font-semibold">Description *</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold">Price (INR) *</label>
                  <input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Discount %</label>
                  <input type="number" min="0" max="90" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Stock</label>
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Category *</label>
                  <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white">
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold">Sub Category</label>
                  <input value={form.subCategory} onChange={(e) => setForm({ ...form, subCategory: e.target.value })} placeholder="e.g. Festive Kanjivarams" className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Weave / Fabric</label>
                  <input value={form.weave} onChange={(e) => setForm({ ...form, weave: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Occasion</label>
                  <select value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white">
                    {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Product Type</label>
                  <select value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white">
                    <option value="Saree">Saree</option>
                    <option value="Salwar Suit">Salwar Suit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold">Color Name</label>
                  <input value={form.colorName} onChange={(e) => setForm({ ...form, colorName: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Color Family</label>
                  <select value={form.colorFamily} onChange={(e) => setForm({ ...form, colorFamily: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white">
                    {COLOR_FAMILIES.map((cf) => <option key={cf} value={cf}>{cf}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Color Hex</label>
                  <div className="flex gap-2 mt-1">
                    <input type="color" value={form.colorHex} onChange={(e) => setForm({ ...form, colorHex: e.target.value })} className="w-9 h-9 rounded border" />
                    <input value={form.colorHex} onChange={(e) => setForm({ ...form, colorHex: e.target.value })} className="flex-1 border rounded-lg px-2 py-2 font-mono" />
                  </div>
                </div>
                <div>
                  <label className="font-semibold">Type of Work</label>
                  <input value={form.typeOfWork} onChange={(e) => setForm({ ...form, typeOfWork: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Card Shape Design (Optional per-product override)</label>
                  <select value={form.cardStyle || 'inherit'} onChange={(e) => setForm({ ...form, cardStyle: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2 bg-white">
                    <option value="inherit">Inherit Global Storefront Design</option>
                    <option value="classic">Classic Rounded</option>
                    <option value="pop_out">3D Pop-Out Cutout (PNG)</option>
                    <option value="temple_arch">Royal Temple Arch</option>
                    <option value="kolam_frame">Golden Kolam Frame</option>
                    <option value="scallop_oval">Heritage Oval</option>
                    <option value="polaroid_editorial">Editorial Polaroid</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold">3D Card Backdrop Color</label>
                  <div className="flex gap-2 mt-1">
                    <input type="color" value={form.cardBgColor || '#5A1019'} onChange={(e) => setForm({ ...form, cardBgColor: e.target.value })} className="w-9 h-9 rounded border cursor-pointer" />
                    <input value={form.cardBgColor || '#5A1019'} onChange={(e) => setForm({ ...form, cardBgColor: e.target.value })} className="flex-1 border rounded-lg px-2 py-2 font-mono" />
                  </div>
                </div>
              </div>

              {/* Image Upload & URL */}
              <div className="bg-[#FAF7F2] p-3.5 rounded-xl border space-y-2">
                <label className="font-semibold block">Product Images</label>
                <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 rounded-lg">
                  <strong>Upload Guide:</strong> Using <strong>3D Pop-Out Cutout</strong>? Upload a <strong>transparent-background PNG cutout</strong> (model/saree without background, 3:4 portrait) so the model pops cleanly above the colored frame. Standard JPG/WEBP works for all other card shapes.
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <label className="px-3 py-2 rounded-lg bg-[#5A1019] text-white cursor-pointer flex items-center gap-1.5">
                    <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <input
                    value={newImgUrl}
                    onChange={(e) => setNewImgUrl(e.target.value)}
                    placeholder="Or paste image URL..."
                    className="flex-1 border rounded-lg px-3 py-2 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newImgUrl.trim()) {
                        setForm((p) => ({ ...p, images: [...p.images, newImgUrl.trim()] }));
                        setNewImgUrl('');
                      }
                    }}
                    className="px-3 py-2 rounded-lg border bg-white font-semibold"
                  >
                    Add URL
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {form.images.map((im, idx) => (
                    <div key={idx} className="relative w-16 h-20 rounded overflow-hidden border">
                      <img src={resolveImageUrl(im)} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))}
                        className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full p-0.5"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Placement Flags */}
              <div className="flex flex-wrap gap-4 pt-1">
                {[
                  ['isNewArrival', 'New Arrival'],
                  ['isTrending', 'Trending Now'],
                  ['isSnehasPick', "Sneha's Pick"],
                  ['isFestEligible', 'Fairy Saree Fest Eligible'],
                  ['isMaharani', 'Maharani Showcase'],
                  ['isActive', 'Active (Visible)'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="accent-[#5A1019]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
                <button type="submit" className="px-6 py-2 rounded-lg bg-[#5A1019] text-white font-semibold">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
