import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import { api, resolveImageUrl, uploadImageFile } from '../api/client';

const EMPTY_CAT = {
  name: '',
  slug: '',
  description: '',
  image: '',
  accentColor: '#5A1019',
  order: 0,
  showInNav: true,
  showInQuickStrip: false,
  isActive: true,
  subItemsText: '',
};

export default function CategoriesTab() {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CAT);

  const load = () => api.get('/categories?all=true').then((res) => setCategories(res.data || []));
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_CAT);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    const flatSubs = (c.subCategoryGroups || []).flatMap((g) => g.items.map((i) => i.name)).join(', ');
    setForm({ ...EMPTY_CAT, ...c, subItemsText: flatSubs });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const items = form.subItemsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }));

    const payload = {
      name: form.name,
      slug: form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: form.description,
      image: form.image,
      accentColor: form.accentColor || '#5A1019',
      order: Number(form.order) || 0,
      showInNav: form.showInNav,
      showInQuickStrip: Boolean(form.showInQuickStrip),
      isActive: form.isActive,
      subCategoryGroups: items.length ? [{ groupTitle: `${form.name} Collections`, items }] : [],
    };

    try {
      if (editingId) await api.put(`/categories/${editingId}`, payload);
      else await api.post('/categories', payload);
      setModalOpen(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving category');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete category');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">Categories &amp; Mega-Menu</h1>
          <p className="text-xs text-gray-500">Create and organize storefront navigation categories &amp; subcategories</p>
        </div>
        <button onClick={openNew} className="px-4 py-2.5 rounded-lg bg-[#5A1019] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus size={15} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl p-4 border border-[#E6DAC8] flex gap-4 items-start">
            <img src={resolveImageUrl(c.image)} alt={c.name} className="w-16 h-20 rounded-lg object-cover bg-[#FAF7F2] shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl text-[#2B1B17]">{c.name}</h3>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="p-1 text-[#5A1019] hover:bg-gray-100 rounded"><Pencil size={13} /></button>
                  <button onClick={() => handleDelete(c._id)} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="text-[11px] text-gray-400">/{c.slug} • Order: {c.order}</div>
              <p className="text-xs text-gray-600 mt-1 line-clamp-2">{c.description}</p>
              <div className="text-[10px] text-[#9E782D] mt-1.5">
                {(c.subCategoryGroups || []).reduce((acc, g) => acc + g.items.length, 0)} subcategories
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-2xl text-[#5A1019]">{editingId ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="font-semibold">Order</label>
                  <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-semibold">Description</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full mt-1 border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold">Subcategories (comma separated)</label>
                <input value={form.subItemsText} onChange={(e) => setForm({ ...form, subItemsText: e.target.value })} placeholder="e.g. Festive Kanjivarams, Soft Silk, Banaras" className="w-full mt-1 border rounded-lg px-3 py-2" />
              </div>
              <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 rounded-lg">
                <strong>Category Image Tip:</strong> For the <strong>3D Pop-Out Cutout</strong> strip, upload a transparent-background PNG model cutout so the model extends cleanly above the colored card!
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-lg bg-[#5A1019] text-white cursor-pointer flex items-center gap-1.5">
                  <Upload size={13} /> Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setForm({ ...form, image: await uploadImageFile(f) });
                    }}
                  />
                </label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image URL" className="flex-1 border rounded-lg px-3 py-2" />
              </div>
              <div className="flex flex-wrap gap-4 items-center">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={form.showInNav} onChange={(e) => setForm({ ...form, showInNav: e.target.checked })} className="accent-[#5A1019]" />
                  <span>Show in Navbar</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={form.showInQuickStrip} onChange={(e) => setForm({ ...form, showInQuickStrip: e.target.checked })} className="accent-[#5A1019]" />
                  <span>Show in Quick Strip</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-[#5A1019]" />
                  <span>Active</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <span>Card Color:</span>
                  <input type="color" value={form.accentColor || '#5A1019'} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="w-6 h-6 rounded border cursor-pointer" />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#5A1019] text-white font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
