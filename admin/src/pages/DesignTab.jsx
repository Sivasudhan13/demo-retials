import { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../api/client';

const SAMPLE_SAREE_IMG = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80';
const SAMPLE_CAT_IMG = 'https://images.unsplash.com/photo-1609748340878-f2174f3b4f6e?auto=format&fit=crop&w=400&q=80';

const PRODUCT_CARD_STYLES = [
  {
    id: 'classic',
    name: 'Classic Rounded',
    desc: 'Clean rounded corners with Golden Kolam corner accents.',
    outer: 'rounded-xl border border-[#DFC07B] bg-[#F4ECE1]',
    inner: 'rounded-xl',
  },
  {
    id: 'pop_out',
    name: '3D Pop-Out Cutout',
    desc: 'Model pops above a colored mandala frame (PNG cutout).',
    outer: 'rounded-2xl border-2 border-white/80 bg-[#134A36] shadow-md',
    inner: 'rounded-xl',
    isPopOut: true,
  },
  {
    id: 'temple_arch',
    name: 'Royal Temple Arch',
    desc: 'Curved South-Indian temple arch with double gold rim.',
    outer: 'rounded-t-[60px] rounded-b-xl border-2 border-[#C59B49] p-1 bg-[#FAF3E6]',
    inner: 'rounded-t-[54px] rounded-b-lg',
  },
  {
    id: 'kolam_frame',
    name: 'Golden Kolam Frame',
    desc: 'Ornate double-bordered Kolam frame on all four corners.',
    outer: 'rounded-xl border-2 border-[#C59B49] p-1 bg-[#FAF3E6] ring-1 ring-[#5A1019]/20',
    inner: 'rounded-lg',
  },
  {
    id: 'scallop_oval',
    name: 'Heritage Oval',
    desc: 'Soft pill/oval portrait frame with antique gold halo.',
    outer: 'rounded-[32px] border-2 border-[#DFC07B] bg-[#F4ECE1]',
    inner: 'rounded-[30px]',
  },
  {
    id: 'polaroid_editorial',
    name: 'Editorial Polaroid',
    desc: 'Thick warm-ivory gallery mat frame with gold border.',
    outer: 'rounded-md p-2 bg-white border border-[#DFC07B] shadow',
    inner: 'rounded',
  },
];

const CATEGORY_STRIP_STYLES = [
  {
    id: 'pop_out',
    name: '3D Pop-Out Cutout',
    outer: 'rounded-2xl border-2 border-white/80 bg-[#7A3E12]',
    inner: 'rounded-xl',
    isPopOut: true,
  },
  {
    id: 'rounded_double',
    name: 'Classic Double-Border',
    outer: 'rounded-xl border-2 border-[#DFC07B] p-1 bg-[#134A36]',
    inner: 'rounded-lg',
  },
  {
    id: 'temple_arch',
    name: 'Temple Arch',
    outer: 'rounded-t-[50px] rounded-b-xl border-2 border-[#DFC07B] p-1 bg-[#3C1D59]',
    inner: 'rounded-t-[44px] rounded-b-lg',
  },
  {
    id: 'circle_medallion',
    name: 'Gold Medallion Circle',
    outer: 'rounded-full border-2 border-[#DFC07B] p-1 bg-[#7D172E] aspect-square mx-auto w-24',
    inner: 'rounded-full',
  },
  {
    id: 'diamond_frame',
    name: 'Royal Cut-Corner',
    outer: 'rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm border-2 border-[#DFC07B] p-1 bg-[#164B47]',
    inner: 'rounded-tl-xl rounded-br-xl',
  },
];

export default function DesignTab() {
  const [config, setConfig] = useState({
    defaultProductCardStyle: 'classic',
    categoryStripStyle: 'pop_out',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api.get('/config').then((res) => {
      if (res.data) setConfig(res.data);
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      await api.put('/config', config);
      setSavedMsg('Storefront card & category designs applied!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save design');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#5A1019]">Card &amp; Category Designs</h1>
          <p className="text-xs text-gray-500">
            Choose from sample shapes below and click Apply to customize your Storefront Product Cards &amp; Category Strip
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-lg border border-[#5A1019] text-[#5A1019] hover:bg-[#FAF1E4] text-xs font-semibold"
          >
            Preview Storefront ↗
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Sparkles size={14} /> {saving ? 'Applying...' : 'Apply Design to Storefront'}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} /> {savedMsg}
        </div>
      )}

      {/* 1. Product Card Shapes */}
      <div className="bg-white rounded-2xl p-6 border border-[#E6DAC8] space-y-4">
        <h2 className="font-serif text-2xl text-[#2B1B17]">1. Product Card Shape Samples (6 Styles)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {PRODUCT_CARD_STYLES.map((st) => {
            const selected = config.defaultProductCardStyle === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setConfig({ ...config, defaultProductCardStyle: st.id })}
                className={`p-3 rounded-2xl border text-left transition flex flex-col gap-3 ${
                  selected ? 'border-[#5A1019] bg-[#FAF1E4] ring-2 ring-[#5A1019]/25' : 'border-gray-200 hover:bg-[#FAF7F2]'
                }`}
              >
                <div className={`relative w-full h-36 ${st.isPopOut ? 'overflow-visible mt-3' : 'overflow-hidden'} ${st.outer}`}>
                  <img
                    src={SAMPLE_SAREE_IMG}
                    alt={st.name}
                    className={`w-full h-full object-cover object-top ${st.inner} ${st.isPopOut ? '-mt-4 scale-105 shadow-md' : ''}`}
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#2B1B17] flex items-center justify-between gap-1">
                    <span>{st.name}</span>
                    {selected && <span className="text-[9px] bg-[#5A1019] text-[#DFC07B] px-1.5 py-0.5 rounded">Applied</span>}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5 leading-snug">{st.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Top Category Strip Shapes */}
      <div className="bg-white rounded-2xl p-6 border border-[#E6DAC8] space-y-4">
        <h2 className="font-serif text-2xl text-[#2B1B17]">2. Category Card Shape Samples (5 Styles)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_STRIP_STYLES.map((st) => {
            const selected = config.categoryStripStyle === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setConfig({ ...config, categoryStripStyle: st.id })}
                className={`p-4 rounded-2xl border text-center transition flex flex-col items-center gap-3 ${
                  selected ? 'border-[#5A1019] bg-[#FAF1E4] ring-2 ring-[#5A1019]/25' : 'border-gray-200 hover:bg-[#FAF7F2]'
                }`}
              >
                <div className={`w-24 h-24 ${st.isPopOut ? 'overflow-visible mt-3' : 'overflow-hidden'} ${st.outer}`}>
                  <img
                    src={SAMPLE_CAT_IMG}
                    alt={st.name}
                    className={`w-full h-full object-cover object-top ${st.inner} ${st.isPopOut ? '-mt-4 scale-105 shadow-md' : ''}`}
                  />
                </div>
                <div className="text-xs font-bold text-[#2B1B17]">{st.name}</div>
                {selected && <span className="text-[9px] bg-[#5A1019] text-[#DFC07B] px-2 py-0.5 rounded-full">Applied</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
