import { ShieldCheck, Star, Heart, Eye, Leaf, MapPin, Phone } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-[#FAF7F2]">
      {/* Header */}
      <section className="max-w-[1100px] mx-auto px-6 pt-14 pb-10 text-center space-y-4">
        <div className="text-[11px] tracking-[0.25em] text-[#9E782D] uppercase">OUR LEGACY &amp; SPIRIT</div>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#5A1019]">
          Weaving Threads of Culture, Elegance &amp; Timeless Grace
        </h1>
        <p className="text-sm text-[#6E5A56] max-w-2xl mx-auto leading-relaxed">
          Snehalayaa Silks is born out of a profound passion for preserving India&apos;s rich handloom heritage. Curated by the elegant actress Sneha, each weave reflects authenticity, superior craftsmanship, and a commitment to keeping master artisan legacies alive.
        </p>
      </section>

      {/* Showroom Hero */}
      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 pb-16">
        <div className="h-[340px] sm:h-[460px] rounded-2xl overflow-hidden shadow-lg">
          <img
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1500&q=85"
            alt="Snehalayaa Flagship Showroom"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Founder Message */}
      <section className="max-w-[1200px] mx-auto px-4 lg:px-8 pb-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-5 aspect-[4/4.5] rounded-2xl overflow-hidden shadow-md">
          <img
            src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"
            alt="Actress Sneha"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 space-y-4">
          <h2 className="font-serif text-4xl sm:text-5xl text-[#2B1B17]">Founder Message</h2>
          <h3 className="font-serif text-2xl text-[#5A1019]">Wrap Yourself In Timeless Elegance With Us</h3>
          <p className="text-sm text-[#4A3B37] leading-relaxed">
            Snehalayaa represents more than just sarees; it celebrates the art of crafting one&apos;s personality. At Snehalayaa Silks, we understand this art like no one else.
          </p>
          <p className="text-sm text-[#4A3B37] leading-relaxed">
            Our commitment to customer satisfaction ensures we deliver sarees of exceptional quality, beauty, and luxury. Each piece showcases the impeccable craftsmanship of our weavers, bringing each saree to life.
          </p>
          <div className="pt-2">
            <div className="font-serif italic text-3xl text-[#2B1B17]">Sneha..</div>
            <div className="text-xs text-[#5A1019] font-medium">Founder of Snehalayaa Silks - Actress Sneha.</div>
          </div>
        </div>
      </section>

      {/* Mission / Vision / Eco */}
      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Heart, title: 'Our Mission', text: 'To empower traditional Indian handloom communities by providing fair wages, sustainable demand, and digital access, while guaranteeing patrons the zenith of authentic silk artistry.' },
            { icon: Eye, title: 'Our Vision', text: 'To become the premier global standard of Indian luxury ethnic wear, celebrated not just for aesthetic majesty, but for ethical preservation and respect for the hands that weave every thread.' },
            { icon: Leaf, title: 'Eco-Conscious Legacy', text: 'We actively adopt natural vegetable dyes, water-saving hand-wash techniques, and organic yarn clusters to ensure our sarees leave a positive legacy for the earth.' },
          ].map((card) => (
            <div key={card.title} className="bg-white rounded-2xl p-7 border border-[#E6DAC8] space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-[#FAF1E4] flex items-center justify-center text-[#9E782D]">
                <card.icon size={18} />
              </div>
              <h3 className="font-serif text-2xl text-[#5A1019]">{card.title}</h3>
              <p className="text-xs text-[#6E5A56] leading-relaxed">{card.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Master Artisans */}
      <section className="max-w-[1200px] mx-auto px-4 lg:px-8 pb-16">
        <div className="text-center mb-8 space-y-2">
          <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">THE HANDS BEHIND THE LOOM</div>
          <h2 className="font-serif text-4xl text-[#5A1019]">Meet Our Master Artisans</h2>
          <p className="text-xs text-[#6E5A56]">Every Snehalayaa saree is an epic poem of human endurance, skill, and creative wisdom.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { name: 'Ramanathan Swamy', role: 'MASTER WEAVER, KANCHIPURAM', bio: 'Wielding the shuttle for over 45 years, Ramanathan specializes in double-warp pure zari borders, taking up to 18 days to weave a single masterwork.', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
            { name: 'Saraswathi Devi', role: 'ZARI DESIGNER, VARANASI', bio: "Devi meticulously drafts traditional 'naksha' designs on cards, transforming ancient folklore into gold motifs woven gracefully on Banarasi silk.", img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80' },
          ].map((art) => (
            <div key={art.name} className="bg-white rounded-2xl p-5 border border-[#E6DAC8] flex items-center gap-5 shadow-sm">
              <img src={art.img} alt={art.name} className="w-24 h-28 rounded-xl object-cover shrink-0" />
              <div>
                <h3 className="font-serif text-2xl text-[#5A1019]">{art.name}</h3>
                <div className="text-[10px] tracking-widest text-[#9E782D] font-semibold mt-0.5">{art.role}</div>
                <p className="text-xs text-[#6E5A56] mt-2 leading-relaxed">{art.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promise */}
      <section className="max-w-[1200px] mx-auto px-4 lg:px-8 pb-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5 aspect-square rounded-2xl overflow-hidden shadow">
          <img
            src="https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=700&q=80"
            alt="Pure Mulberry Silk Zari"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 space-y-5">
          <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">THE SNEHALAYAA PROMISE</div>
          <h2 className="font-serif text-4xl text-[#5A1019]">Uncompromised Purity &amp; Integrity</h2>
          <div className="space-y-4">
            {[
              { icon: ShieldCheck, title: 'Silk Mark Certified', desc: '100% natural, pure mulberry silk verified by the Silk Mark Organisation of India.' },
              { icon: Star, title: 'Authentic Zari', desc: 'Crafted exclusively using genuine silver zari plated with pure 24-karat gold.' },
              { icon: Heart, title: 'Ethical Procurement', desc: 'Direct payment systems that cut out middle-men, ensuring artisans receive up to 85% of saree value.' },
            ].map((p) => (
              <div key={p.title} className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-full bg-[#FAF1E4] flex items-center justify-center text-[#9E782D] shrink-0">
                  <p.icon size={17} />
                </div>
                <div>
                  <div className="font-semibold text-sm text-[#2B1B17]">{p.title}</div>
                  <div className="text-xs text-[#6E5A56]">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 pb-16">
        <div className="text-center mb-8">
          <div className="text-[11px] tracking-[0.22em] text-[#9E782D] uppercase">LOVED BY YOU</div>
          <h2 className="font-serif text-4xl text-[#5A1019] mt-1">Stories of Celebration</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { quote: "The weight, the drape, the deep gold zari was exactly as shown during actress Sneha's campaign presentation. It felt so regal for my daughter's wedding.", author: 'Srinidhi Iyer · Chennai' },
            { quote: 'Incredibly beautiful fabric. The hand-woven Chanderi feels like second skin. Truly worth the premium price for authentic Indian art.', author: 'Rekha Sharma · Mumbai' },
            { quote: 'The live video shopping experience made purchasing from London stress-free. They held up multiple shades of Plum in natural daylight.', author: 'Dr. Kavitha Naidu · London' },
          ].map((t) => (
            <div key={t.author} className="bg-white rounded-2xl p-6 border border-[#E6DAC8] space-y-4 shadow-sm">
              <div className="text-[#C59B49] text-sm">★★★★★</div>
              <p className="font-serif italic text-lg text-[#2B1B17] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <div className="text-xs font-semibold text-[#5A1019]">{t.author}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Stores */}
      <section id="stores" className="max-w-[1280px] mx-auto px-4 lg:px-8 pb-10">
        <h2 className="font-serif text-3xl text-[#5A1019] mb-6 text-center">Visit Our Flagship Boutiques</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { city: 'Demo Flagship — Demo Nagar', address: '12, Demo Street, Demo Nagar, Demo City 600001', phone: '+91 90000 00000', email: 'abx.address.detail@gmail.com' },
            { city: 'Demo Boutique — Demo Puram', address: '45, Demo Avenue, Demo Puram, Demo City 641002', phone: '+91 90000 00001', email: 'abx.address.detail@gmail.com' },
          ].map((s) => (
            <div key={s.city} className="bg-white rounded-xl p-6 border border-[#E6DAC8] space-y-2">
              <h3 className="font-serif text-2xl text-[#2B1B17]">{s.city}</h3>
              <p className="text-xs text-[#6E5A56] flex items-center gap-1.5"><MapPin size={14} className="text-[#5A1019]" /> {s.address}</p>
              <p className="text-xs text-[#5A1019] font-medium flex items-center gap-1.5"><Phone size={14} /> {s.phone} • {s.email}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
