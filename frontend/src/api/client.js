import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('snh_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const resolveImageUrl = (url) => {
  if (!url) return FALLBACK_SAREE_SVG;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return `${API_BASE}${url}`;
};

export const FALLBACK_SAREE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5A1019"/>
          <stop offset="100%" stop-color="#2D070C"/>
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="url(#g)"/>
      <rect x="24" y="24" width="552" height="752" fill="none" stroke="#C59B49" stroke-width="2" opacity="0.6"/>
      <text x="50%" y="48%" fill="#DFC07B" font-family="Georgia, serif" font-size="32" text-anchor="middle">SNEHALAYAA</text>
      <text x="50%" y="53%" fill="#FAF7F2" font-family="sans-serif" font-size="14" letter-spacing="4" text-anchor="middle">HERITAGE SILKS</text>
    </svg>`
  );
