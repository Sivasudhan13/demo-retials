import { useState } from 'react';
import { Video, MapPin, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

const TIME_SLOTS = ['10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

export default function VirtualShoppingPage() {
  const [form, setForm] = useState({
    appointmentType: 'Virtual Video Call',
    date: '',
    timeSlot: '11:30 AM',
    name: '',
    phone: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/appointments', form);
      setSubmitted(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not book session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <div className="bg-[#5A1019] text-white py-16 px-6 text-center relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-3 relative z-10">
          <h1 className="font-serif text-4xl sm:text-5xl">Bespoke Virtual Styling</h1>
          <p className="text-xs sm:text-sm text-[#EADFD5]">
            Experience the authentic joy of draping wherever you are in the world. Our advisors will present our heritage handloom sarees in high-definition live streams.
          </p>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Steps & Stylists */}
        <div className="lg:col-span-6 space-y-8">
          <div>
            <h2 className="font-serif text-3xl text-[#5A1019] mb-5">How live shopping works</h2>
            <div className="space-y-5">
              {[
                { num: '01', title: 'Schedule Your Slot', desc: 'Choose a convenient date and time. Share your fabric, occasion, and color preferences with our stylists.' },
                { num: '02', title: 'Personal Stylist Session', desc: 'Connect on a one-on-one video call. Your advisor will drape and demonstrate raw silk weights in actual day light.' },
                { num: '03', title: 'Worldwide Safe Delivery', desc: 'We stitch custom blouses to perfection and deliver fully packaged heritage boxes internationally.' },
              ].map((s) => (
                <div key={s.num} className="flex gap-4">
                  <span className="font-serif text-lg text-[#9E782D] font-bold">{s.num}</span>
                  <div>
                    <h3 className="font-semibold text-sm text-[#2B1B17]">{s.title}</h3>
                    <p className="text-xs text-[#6E5A56] mt-1 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-serif text-3xl text-[#5A1019] mb-4">Meet Your Stylists</h2>
            <div className="space-y-3">
              {[
                { name: 'Sneha G.', role: 'Chief Heritage Consultant', spec: 'Specialty: Muhurtham Kanjivaram styling', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=200&q=80' },
                { name: 'Meera Nair', role: 'Artisan Liaison', spec: 'Specialty: Handloom weavers expert', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=200&q=80' },
              ].map((st) => (
                <div key={st.name} className="bg-white rounded-xl p-4 border border-[#E6DAC8] flex items-center gap-4">
                  <img src={st.img} alt={st.name} className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold text-sm text-[#2B1B17]">{st.name}</div>
                    <div className="text-xs text-[#9E782D]">{st.role}</div>
                    <div className="text-[11px] text-[#6E5A56]">{st.spec}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Booking Form */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E6DAC8] shadow-sm">
            <h2 className="font-serif text-3xl text-[#5A1019] mb-5">Book Appointment</h2>

            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 size={44} className="text-emerald-600 mx-auto" />
                <h3 className="font-serif text-2xl text-[#2B1B17]">Stylist Session Scheduled!</h3>
                <p className="text-xs text-[#6E5A56]">
                  We&apos;ve booked your {form.appointmentType} for <strong>{form.date}</strong> at <strong>{form.timeSlot}</strong>. We&apos;ll confirm on WhatsApp shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 px-5 py-2 rounded-md bg-[#5A1019] text-white text-xs font-semibold"
                >
                  Book Another Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-[10px] font-bold tracking-wider uppercase text-gray-500">Appointment Type</label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {[
                      { type: 'Virtual Video Call', sub: 'via Zoom / WhatsApp', icon: Video },
                      { type: 'In-Store Private Visit', sub: 'Chennai & Coimbatore', icon: MapPin },
                    ].map((opt) => (
                      <button
                        type="button"
                        key={opt.type}
                        onClick={() => setForm({ ...form, appointmentType: opt.type })}
                        className={`p-3 rounded-xl border text-left transition ${
                          form.appointmentType === opt.type
                            ? 'bg-[#FAF1E4] border-[#C59B49] ring-1 ring-[#C59B49]'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#2B1B17] flex items-center gap-1.5">
                          <opt.icon size={14} className="text-[#5A1019]" /> {opt.type}
                        </div>
                        <div className="text-[10px] text-gray-500 mt-0.5">{opt.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold tracking-wider uppercase text-gray-500">Select Date *</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full mt-1.5 border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A1019]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold tracking-wider uppercase text-gray-500">Select Time Slot *</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setForm({ ...form, timeSlot: slot })}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition ${
                          form.timeSlot === slot
                            ? 'bg-[#5A1019] text-white border-[#5A1019]'
                            : 'bg-white text-[#2B1B17] border-gray-200'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold tracking-wider uppercase text-gray-500">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Priyadharshini Raj"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full mt-1.5 border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A1019]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold tracking-wider uppercase text-gray-500">Your Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +919876543210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full mt-1.5 border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A1019]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-lg bg-[#5A1019] hover:bg-[#420A11] text-white text-sm font-semibold transition"
                >
                  {loading ? 'Scheduling...' : 'Schedule Stylist Session'}
                </button>
                <p className="text-[11px] text-center text-gray-400">We&apos;ll confirm your slot on WhatsApp.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
