import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, FALLBACK_SAREE_SVG, resolveImageUrl } from '../api/client';

export default function BlogsPage() {
  const { slug } = useParams();
  const [blogs, setBlogs] = useState([]);
  const [activeBlog, setActiveBlog] = useState(null);

  useEffect(() => {
    api.get('/blogs').then((res) => setBlogs(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (slug) {
      api.get(`/blogs/${slug}`).then((res) => setActiveBlog(res.data)).catch(() => {});
    } else {
      setActiveBlog(null);
    }
  }, [slug]);

  if (activeBlog) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <Link to="/blogs" className="text-xs font-semibold text-[#5A1019] hover:underline">← Back to Chronicle</Link>
        <div className="text-xs text-gray-500">{activeBlog.publishedDate}</div>
        <h1 className="font-serif text-4xl text-[#2B1B17]">{activeBlog.title}</h1>
        <img
          src={resolveImageUrl(activeBlog.image)}
          alt={activeBlog.title}
          onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
          className="w-full h-80 object-cover rounded-2xl"
        />
        <p className="text-base text-[#4A3B37] leading-relaxed whitespace-pre-line">
          {activeBlog.content || activeBlog.excerpt}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-[1300px] mx-auto px-4 lg:px-8 py-12">
      <div className="text-center mb-10">
        <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">THE SNEHALAYAA CHRONICLE</div>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#5A1019] mt-1">Stories &amp; Heritage Guides</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((b) => (
          <Link key={b._id} to={`/blogs/${b.slug}`} className="bg-white rounded-2xl overflow-hidden border border-[#E6DAC8] hover:shadow-md transition group">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src={resolveImageUrl(b.image)}
                alt={b.title}
                onError={(e) => { e.currentTarget.src = FALLBACK_SAREE_SVG; }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 space-y-2">
              <div className="text-[11px] text-gray-400">{b.publishedDate}</div>
              <h2 className="font-serif text-2xl text-[#2B1B17] group-hover:text-[#5A1019]">{b.title}</h2>
              <p className="text-xs text-[#6E5A56] line-clamp-3">{b.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
