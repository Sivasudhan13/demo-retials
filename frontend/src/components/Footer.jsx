import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, Scissors, Headphones, Globe, MessageCircle, Instagram, User, MapPin } from 'lucide-react';
import { api } from '../api/client';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await api.post('/subscribers', { email });
      setSubMsg('Thank you for joining the Snehalayaa family!');
      setEmail('');
    } catch {
      setSubMsg('Could not subscribe right now.');
    }
  };

  return (
    <footer className="mt-16">
      {/* Trust Metrics Strip */}
      <div className="bg-[#FAF7F2] border-t border-[#E6DAC8] py-12">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { icon: PackageCheck, stat: '5M+', label: 'Successful Deliveries' },
            { icon: Scissors, stat: '1500+', label: 'Designers' },
            { icon: Headphones, stat: '24/7', label: 'Customer Support' },
            { icon: Globe, stat: '75+', label: 'Countries Served' },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <item.icon size={34} strokeWidth={1.3} className="text-[#5A1019] mb-3" />
              <div className="font-serif text-2xl font-semibold text-[#2B1B17]">{item.stat}</div>
              <div className="text-xs text-[#6E5A56] mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stay Close Newsletter Banner */}
      <div className="relative bg-[#3D0D14] text-white py-14 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_#C59B49_0%,_transparent_65%)]" />
        <div className="relative max-w-2xl mx-auto text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-medium">Stay Close to Demo Silks</h2>
          <p className="text-sm text-[#EADFD5] mt-2">
            New collections, exclusive drops and stories — delivered with grace.
          </p>
          <form onSubmit={handleSubscribe} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-md bg-white text-[#2B1B17] text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-md bg-[#B58938] hover:bg-[#C59B49] text-[#2B1B17] font-semibold text-sm transition"
            >
              Subscribe
            </button>
          </form>
          {subMsg && <p className="text-xs text-[#DFC07B] mt-2">{subMsg}</p>}
          <div className="mt-5">
            <a
              href="https://wa.me/919994511555"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-white/30 bg-[#1B4D3E]/80 hover:bg-[#1B4D3E] text-xs font-medium transition"
            >
              <MessageCircle size={15} />
              Join us on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Maroon Footer */}
      <div className="bg-[#5A1019] text-[#FAF7F2] pt-14 pb-8 border-t-2 border-[#C59B49]">
        <div className="max-w-[1360px] mx-auto px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/15">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <svg viewBox="0 0 40 40" className="w-8 h-8 text-[#DFC07B]" fill="none" stroke="currentColor" strokeWidth="1.4">
                <circle cx="20" cy="20" r="17" />
                <polygon points="20,5 33,27 7,27" />
                <polygon points="20,35 33,13 7,13" />
              </svg>
              <div>
                <div className="font-serif text-xl tracking-[0.14em] font-semibold">DEMO</div>
                <div className="text-[9px] tracking-[0.35em] text-[#DFC07B]">SILKS</div>
              </div>
            </div>
            <p className="text-xs text-[#EADFD5] leading-relaxed">
              Authentic Indian silk sarees, woven with intention.
            </p>
            <div className="text-[11px] text-[#DFC07B] mt-3 space-y-1">
              <div>Email: abx.address.detail@gmail.com</div>
              <div>Demo Address: 12, Demo Street, Demo Nagar, Chennai</div>
            </div>
            <div className="flex items-center gap-3 mt-5 text-[#DFC07B]">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white"><Instagram size={17} /></a>
              <Link to="/about" className="hover:text-white"><User size={17} /></Link>
              <Link to="/about#stores" className="hover:text-white"><MapPin size={17} /></Link>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-4 text-white">Shop</h4>
            <ul className="space-y-2.5 text-xs text-[#EADFD5]">
              <li><Link to="/collections/silk" className="hover:text-[#DFC07B]">Sarees</Link></li>
              <li><Link to="/collections/new-arrival" className="hover:text-[#DFC07B]">New Arrivals</Link></li>
              <li><Link to="/collections/maharani-bridal-collection" className="hover:text-[#DFC07B]">Bridal</Link></li>
              <li><Link to="/collections/maharani-bridal-collection" className="hover:text-[#DFC07B]">Maharani</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-4 text-white">Help</h4>
            <ul className="space-y-2.5 text-xs text-[#EADFD5]">
              <li><Link to="/track-order" className="hover:text-[#DFC07B]">Track Order</Link></li>
              <li><Link to="/virtual-shopping" className="hover:text-[#DFC07B]">Contact Us</Link></li>
              <li><Link to="/about" className="hover:text-[#DFC07B]">Shipping Details</Link></li>
              <li><Link to="/about" className="hover:text-[#DFC07B]">Returns &amp; Exchanges</Link></li>
              <li><Link to="/about" className="hover:text-[#DFC07B]">FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-4 text-white">About</h4>
            <ul className="space-y-2.5 text-xs text-[#EADFD5]">
              <li><Link to="/about" className="hover:text-[#DFC07B]">Our Story</Link></li>
              <li><Link to="/about#stores" className="hover:text-[#DFC07B]">Stores</Link></li>
              <li><Link to="/about" className="hover:text-[#DFC07B]">Terms &amp; Conditions</Link></li>
              <li><Link to="/about" className="hover:text-[#DFC07B]">Privacy Policy</Link></li>
              <li><Link to="/blogs" className="hover:text-[#DFC07B]">Chronicle</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-4 text-white">Services</h4>
            <ul className="space-y-2.5 text-xs text-[#EADFD5]">
              <li><Link to="/virtual-shopping" className="hover:text-[#DFC07B]">Virtual Shopping</Link></li>
              <li><Link to="/collections/all" className="hover:text-[#DFC07B]">International Shopping</Link></li>
              <li><Link to="/virtual-shopping" className="hover:text-[#DFC07B]">Book a Session</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Payment & Copyright Row */}
        <div className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#EADFD5]">
          <div className="flex items-center gap-2">
            {['VISA', 'MC', 'UPI', 'AMEX', 'RuPay'].map((pm) => (
              <span key={pm} className="px-2 py-1 rounded bg-white text-[#2B1B17] font-bold text-[10px]">
                {pm}
              </span>
            ))}
          </div>
          <div>India · INR (₹) · Ship worldwide</div>
          <div>© 2026 Demo Silks. All rights reserved.</div>
        </div>
      </div>

      {/* Floating WhatsApp FAB */}
      <a
        href="https://wa.me/919994511555"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white shadow-xl flex items-center justify-center transition transform hover:scale-105"
      >
        <MessageCircle size={24} />
      </a>
    </footer>
  );
}
