import { useEffect, useState } from 'react';
import { Upload, Sparkles, Palette } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

const COLOR_FAMILIES = [
  { name: 'Red', rgb: [166, 28, 36] },
  { name: 'Pink', rgb: [199, 24, 96] },
  { name: 'Purple', rgb: [78, 38, 107] },
  { name: 'Blue', rgb: [29, 62, 138] },
  { name: 'Green', rgb: [29, 70, 53] },
  { name: 'Yellow', rgb: [224, 155, 24] },
  { name: 'Orange', rgb: [217, 107, 39] },
  { name: 'Gold', rgb: [199, 169, 107] },
  { name: 'Beige', rgb: [223, 210, 195] },
  { name: 'White', rgb: [243, 236, 224] },
  { name: 'Black', rgb: [31, 29, 28] },
];

const WEAVE_KEYWORDS = [
  { key: 'kanjivaram', label: 'Kanjivaram' },
  { key: 'kanchipuram', label: 'Kanjivaram' },
  { key: 'banarasi', label: 'Banarasi' },
  { key: 'tussar', label: 'Tussar Silk' },
  { key: 'linen', label: 'Linen' },
  { key: 'cotton', label: 'Cotton Silk' },
  { key: 'dola', label: 'Dola Silk' },
  { key: 'mysore', label: 'Semi Mysore Silk' },
  { key: 'chanderi', label: 'Chanderi' },
];

export function analyzeImageLocally(dataUrl, fileName = '') {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 32, 32);
      const data = ctx.getImageData(0, 0, 32, 32).data;

      // Focus on center 60% of the image where the dress/saree usually sits
      let r = 0, g = 0, b = 0, count = 0;
      for (let y = 6; y < 26; y++) {
        for (let x = 6; x < 26; x++) {
          const idx = (y * 32 + x) * 4;
          r += data[idx];
          g += data[idx + 1];
          b += data[idx + 2];
          count++;
        }
      }
      const avgR = Math.round(r / count);
      const avgG = Math.round(g / count);
      const avgB = Math.round(b / count);

      const hex =
        '#' +
        [avgR, avgG, avgB].map((v) => v.toString(16).padStart(2, '0')).join('');

      // Find nearest Color Family
      let bestFamily = 'Red';
      let bestDist = Infinity;
      for (const cf of COLOR_FAMILIES) {
        const d = Math.sqrt(
          (avgR - cf.rgb[0]) ** 2 + (avgG - cf.rgb[1]) ** 2 + (avgB - cf.rgb[2]) ** 2
        );
        if (d < bestDist) {
          bestDist = d;
          bestFamily = cf.name;
        }
      }

      // Extract material/weave hint from filename if present
      const lowerName = (fileName || '').toLowerCase();
      const matchedWeave = WEAVE_KEYWORDS.find((w) => lowerName.includes(w.key))?.label || '';

      resolve({
        preview: dataUrl,
        hex,
        colorFamily: bestFamily,
        detectedWeave: matchedWeave,
      });
    };
    img.src = dataUrl;
  });
}

export default function ImageSearchPage() {
  const [analysis, setAnalysis] = useState(() => {
    const saved = sessionStorage.getItem('snh_visual_search');
    return saved ? JSON.parse(saved) : null;
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!analysis?.hex) return;
    setLoading(true);
    const params = new URLSearchParams({
      hex: analysis.hex,
      limit: '16',
    });
    if (analysis.detectedWeave) {
      params.set('weave', analysis.detectedWeave);
    }
    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        // Fallback without weave filter if weave+hex yielded 0
        if ((res.data.products || []).length === 0 && analysis.detectedWeave) {
          return api.get(`/products?hex=${encodeURIComponent(analysis.hex)}&limit=16`).then((r2) => {
            setResults(r2.data.products || []);
          });
        }
        setResults(res.data.products || []);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [analysis]);

  const handleNewFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const res = await analyzeImageLocally(ev.target.result, file.name);
      sessionStorage.setItem('snh_visual_search', JSON.stringify(res));
      setAnalysis(res);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10">
      <div className="mb-7">
        <h1 className="font-serif text-3xl sm:text-4xl text-[#2B1B17]">Visual Search Results</h1>
        <p className="text-xs sm:text-sm text-[#6E5A56] mt-1">
          Sarees that look like your photo, best match first.
        </p>
      </div>

      {!analysis ? (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-12 text-center max-w-xl mx-auto space-y-4">
          <Upload size={36} className="text-[#5A1019] mx-auto" />
          <h2 className="font-serif text-2xl text-[#2B1B17]">Upload a Saree Photo</h2>
          <p className="text-xs text-[#6E5A56]">
            Your photo is analyzed locally in your browser (never stored on cloud) to match colour, weave, and style.
          </p>
          <label className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#5A1019] text-white text-xs font-semibold cursor-pointer">
            <Upload size={14} /> Choose Image
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleNewFile(e.target.files?.[0])} />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Uploaded Image & Local Analysis Panel */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl p-3 border border-[#E6DAC8] shadow-xs space-y-3">
              <div className="rounded-xl overflow-hidden bg-[#FAF7F2]">
                <img src={analysis.preview} alt="Uploaded inspiration" className="w-full max-h-[380px] object-cover" />
              </div>

              <div className="px-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center gap-1">
                    <Palette size={13} className="text-[#5A1019]" /> Detected Shade:
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-[#2B1B17]">
                    <span className="w-3.5 h-3.5 rounded-full border" style={{ backgroundColor: analysis.hex }} />
                    {analysis.colorFamily}
                  </span>
                </div>

                {analysis.detectedWeave && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1">
                      <Sparkles size={13} className="text-[#9E782D]" /> Material Hint:
                    </span>
                    <span className="font-semibold text-[#5A1019]">{analysis.detectedWeave}</span>
                  </div>
                )}

                <div>
                  <label className="text-[11px] text-gray-500 block mb-1">Refine Material / Weave:</label>
                  <select
                    value={analysis.detectedWeave || ''}
                    onChange={(e) => {
                      const updated = { ...analysis, detectedWeave: e.target.value };
                      sessionStorage.setItem('snh_visual_search', JSON.stringify(updated));
                      setAnalysis(updated);
                    }}
                    className="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-[#FAF7F2]"
                  >
                    <option value="">All Materials / Weaves</option>
                    <option value="Kanjivaram">Kanjivaram Silk</option>
                    <option value="Banarasi">Banarasi Silk</option>
                    <option value="Tussar Silk">Tussar Silk</option>
                    <option value="Dola Silk">Dola Silk</option>
                    <option value="Cotton Silk">Cotton Silk</option>
                    <option value="Linen">Linen</option>
                    <option value="Semi Mysore Silk">Semi Mysore Silk</option>
                  </select>
                </div>

                <label className="w-full py-2 rounded-lg border border-[#5A1019] text-[#5A1019] hover:bg-[#5A1019] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition">
                  <Upload size={13} /> Upload Another Photo
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleNewFile(e.target.files?.[0])} />
                </label>
              </div>
            </div>
          </div>

          {/* Right Matching Products Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] rounded-xl bg-[#EFE5D6] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {results.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
