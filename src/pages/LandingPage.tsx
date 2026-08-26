import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import {
  Compass,
  CalendarCheck,
  Sparkles,
  ShieldCheck,
  Wifi,
  Coffee,
  Tv,
  Utensils,
  SunMedium,
  CheckCircle2,
  ChevronRight,
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';

interface LandingPageProps {
  setActiveTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ setActiveTab }) => {
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);

  useEffect(() => {
    fetchApi('/room-types').then((res) => {
      if (res.success && res.roomTypes) setRoomTypes(res.roomTypes);
    });
    fetchApi('/feedback').then((res) => {
      if (res.success && res.feedbacks) setFeedbacks(res.feedbacks.slice(0, 3));
    });
  }, []);

  return (
    <div className="space-y-12 pb-16 animate-in fade-in duration-500">
      {/* Hero Showcase Banner */}
      <section className="relative rounded-[32px] overflow-hidden bg-[#5A5A40] text-[#FEFEFB] p-8 md:p-14 shadow-xl border border-[#D1D1C6]">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0 opacity-25 mix-blend-overlay">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1600&auto=format&fit=crop"
            alt="Luxury Stay Hotel"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest text-[#FEFEFB] border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-[#C2B280]" />
            Beverly Hills Sanctuary Collection
          </div>

          <h1 className="text-4xl sm:text-6xl font-serif font-semibold leading-tight tracking-tight">
            Where Modern Luxury Meets Botanical Serenity
          </h1>

          <p className="text-base text-[#EAE9E1] font-light leading-relaxed max-w-xl">
            Experience bespoke hospitality tailored to your highest desires. Nestled among tranquil gardens with 24/7 butler service, organic fine dining, and holistic spa retreats.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => setActiveTab('book-now')}
              className="px-8 py-3.5 rounded-full bg-[#FEFEFB] text-[#424B35] font-bold text-xs uppercase tracking-widest shadow-lg hover:bg-[#EAE9E1] transition-all transform hover:-translate-y-0.5"
            >
              Reserve Your Suite
            </button>
            <button
              onClick={() => setActiveTab('rooms-public')}
              className="px-8 py-3.5 rounded-full border border-[#D1D1C6] text-[#FEFEFB] font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
            >
              Explore Collection
            </button>
          </div>
        </div>

        {/* Floating Quick Stats Panel */}
        <div className="hidden lg:flex absolute bottom-8 right-8 z-10 bg-white/90 backdrop-blur-md text-[#424B35] p-6 rounded-3xl border border-[#D1D1C6] shadow-xl gap-8">
          <div>
            <div className="font-serif text-2xl font-bold text-[#5A5A40]">4.9 / 5</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">Guest Satisfaction</div>
          </div>
          <div className="w-px bg-[#D1D1C6]" />
          <div>
            <div className="font-serif text-2xl font-bold text-[#5A5A40]">100%</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">Organic Amenities</div>
          </div>
          <div className="w-px bg-[#D1D1C6]" />
          <div>
            <div className="font-serif text-2xl font-bold text-[#5A5A40]">24/7</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">Concierge Service</div>
          </div>
        </div>
      </section>

      {/* Featured Room Collection Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A7D6D]">Accommodations</span>
            <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Signature Suites & Residences</h2>
          </div>
          <button
            onClick={() => setActiveTab('rooms-public')}
            className="text-xs font-bold uppercase tracking-wider text-[#5A5A40] hover:text-[#424B35] flex items-center gap-1"
          >
            View All Suites <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roomTypes.slice(0, 3).map((type) => (
            <div key={type._id} className="natural-card overflow-hidden flex flex-col group">
              <div className="h-56 bg-[#EAE9E1] relative overflow-hidden">
                <img
                  src={type.images[0]}
                  alt={type.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-[#424B35] font-serif font-bold text-sm px-3 py-1 rounded-full border border-[#D1D1C6]">
                  ${type.basePrice} <span className="text-[10px] font-sans font-normal text-[#7A7D6D]">/ night</span>
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#424B35]">{type.name}</h3>
                  <p className="text-xs text-[#7A7D6D] mt-1.5 leading-relaxed line-clamp-2">{type.description}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {type.amenities.slice(0, 3).map((a: string, i: number) => (
                    <span key={i} className="text-[10px] font-medium text-[#5A5A40] bg-[#EAE9E1] px-2.5 py-1 rounded-full">
                      {a}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => setActiveTab('book-now')}
                  className="w-full py-2.5 rounded-full btn-natural-outline text-xs uppercase tracking-wider"
                >
                  Reserve {type.name}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hotel Experiences & Amenities */}
      <section className="bg-white rounded-[32px] p-8 md:p-12 border border-[#E5E5DE] space-y-8">
        <div className="text-center max-w-lg mx-auto space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A7D6D]">The LuxuryStay Standard</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">World-Class Hospitality Amenities</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Utensils, title: 'Artisanal Dining', desc: 'Farm-to-table gourmet dining prepared by Michelin-starred chefs.' },
            { icon: SunMedium, title: 'Botanical Spa', desc: 'Holistic wellness, aromatherapy massages, and heated infinity pool.' },
            { icon: Wifi, title: 'Ultra-High Fiber', desc: 'Complimentary high-speed WiFi throughout the entire sanctuary.' },
            { icon: Coffee, title: 'In-Suite Bar', desc: 'Freshly roasted espresso and curated organic teas stocked daily.' },
          ].map((item, idx) => (
            <div key={idx} className="p-6 bg-[#F5F5F0] rounded-3xl border border-[#D1D1C6] text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#5A5A40] text-white flex items-center justify-center">
                <item.icon className="w-6 h-6 text-[#C2B280]" />
              </div>
              <h4 className="font-serif font-bold text-lg text-[#424B35]">{item.title}</h4>
              <p className="text-xs text-[#7A7D6D] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Guest Reviews Section */}
      <section className="space-y-6">
        <div className="text-center max-w-md mx-auto">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A7D6D]">Guest Testimonials</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Stories of Unrivaled Elegance</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {feedbacks.map((fb, idx) => (
            <div key={idx} className="natural-card p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center gap-1 text-[#D2691E]">
                {[...Array(fb.overallRating || 5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-[#424B35] italic leading-relaxed">&ldquo;{fb.comments}&rdquo;</p>
              <div className="pt-3 border-t border-[#E5E5DE] flex items-center justify-between">
                <span className="text-xs font-bold text-[#5A5A40]">{fb.guest?.name || 'Verified Guest'}</span>
                <span className="text-[10px] text-[#7A7D6D]">Verified Stay</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
