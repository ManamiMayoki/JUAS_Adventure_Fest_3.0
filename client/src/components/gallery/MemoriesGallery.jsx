import React, { useState } from 'react';
import { Camera, MapPin, Calendar, Heart, Award, Sparkles, ExternalLink } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

const GALLERY_ITEMS = [
  {
    id: 1,
    title: 'Adventure Fest 2.0 Torch Rally',
    category: 'Adventure Fest 2.0',
    date: 'February 2024',
    location: 'Central Shaheed Minar, JU',
    description: 'Electrifying torch rally kickstarting Adventure Fest 2.0 under the campus night sky with over 500 torchbearers.',
    tag: 'FEST 2.0 HIGHLIGHT',
    accent: '#FF9E00',
  },
  {
    id: 2,
    title: 'July Protiki Mini Marathon 2025 (7.36 KM)',
    category: 'Marathons',
    date: 'July 2025',
    location: 'Shaheed Minar → Dairy Gate Loop',
    description: 'Commemorative 7.36 KM campus marathon honoring the spirit of youth solidarity with 800+ student runners.',
    tag: '7.36 KM RUN',
    accent: '#00E5FF',
  },
  {
    id: 3,
    title: 'Bijoy Dibosh Mini Marathon 2025',
    category: 'Marathons',
    date: '16 December 2025',
    location: 'Central Field & Lake Trails',
    description: 'Victory Day marathon uniting campus athletes and runners from across Dhaka division in celebration of freedom.',
    tag: 'ANNUAL RACE',
    accent: '#10B981',
  },
  {
    id: 4,
    title: 'Annapurna Circuit & Himalayan High Pass',
    category: 'Peak Expeditions & Camping',
    date: 'October 2024',
    location: 'Thorong La Pass (5,416m), Nepal',
    description: 'JUAS high-altitude expedition team summiting the world-renowned Thorong La Pass with the official club flag.',
    tag: 'HIMALAYA SUMMIT',
    accent: '#FF2A85',
  },
  {
    id: 5,
    title: 'Meghalaya Caving & Water Rappelling',
    category: 'Peak Expeditions & Camping',
    date: 'April 2024',
    location: 'Cherrapunji & Mawmluh Caves',
    description: 'Wilderness spelunking and waterfall rappelling expedition pushing members through technical limestone cave networks.',
    tag: 'EXPEDITION',
    accent: '#00E5FF',
  },
  {
    id: 6,
    title: 'JU Forest Perimeter Bushcraft & Campfire',
    category: 'Peak Expeditions & Camping',
    date: 'Winter 2024',
    location: 'Taragonj Wildlife Lake Boundary',
    description: 'Traditional outdoor survival camp with bivouac shelters, knot craft drills, and acoustic stargazing jam.',
    tag: 'CAMPFIRE LORE',
    accent: '#FF9E00',
  },
  {
    id: 7,
    title: 'Bandarban & Thanchi Winter Relief Mission',
    category: 'Social Work',
    date: 'January 2025',
    location: 'Remote Indigenous Hamlets, Thanchi',
    description: 'Distribution of warm clothes, medical supplies, and educational gear to remote hilly indigenous communities.',
    tag: 'HILL TRACTS AID',
    accent: '#10B981',
  },
  {
    id: 8,
    title: 'Rangamati & Khagrachari Flood Response',
    category: 'Social Work',
    date: 'August 2024',
    location: 'Chittagong Hill Tracts',
    description: 'Emergency rescue teams and clean water filtration kits deployed by JUAS volunteers during devastating flash floods.',
    tag: 'DISASTER RELIEF',
    accent: '#FF2A85',
  },
  {
    id: 9,
    title: 'Adventure Fest 2.0 Grand Cultural Night',
    category: 'Adventure Fest 2.0',
    date: 'February 2024',
    location: 'Selim Al Deen Muktomoncho',
    description: 'Massive open-air celebration featuring underground indie bands, champion podium felicitations, and fest anthem.',
    tag: 'CONCERT FINALE',
    accent: '#00E5FF',
  },
];

const PREVIOUS_SPONSORS = [
  { name: 'Septex', role: 'Official Apparel Partner' },
  { name: 'Aktive+', role: 'Hydration & Nutrition' },
  { name: 'Tackyte', role: 'Technical Gear' },
  { name: 'Outdoors BD', role: 'Adventure Equipment' },
  { name: 'Bombay Sweets', role: 'Refreshment Partner' },
  { name: 'Everest', role: 'Expedition Partner' },
  { name: 'Channel 24', role: 'Broadcast Media' },
  { name: 'Sunquick', role: 'Beverage Partner' },
  { name: 'Bruvana', role: 'Energy Drink' },
];

export const MemoriesGallery = () => {
  const [activeCategory, setActiveCategory] = useState('All Memories');
  const { playClick } = useAudio();

  const categories = [
    'All Memories',
    'Adventure Fest 2.0',
    'Marathons',
    'Peak Expeditions & Camping',
    'Social Work',
  ];

  const filteredItems =
    activeCategory === 'All Memories'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section id="gallery" className="py-20 bg-[#0B0F19] relative select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182035] border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-3">
            <Camera className="w-3.5 h-3.5 text-[#FF9E00]" />
            <span>JUAS HERITAGE & EXPEDITION ARCHIVE</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            MEMORIES & <span className="text-neon-sunset">LEGACY GALLERY</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Relive previous Adventure Fest editions, marathon milestones, Himalayan summits, and humanitarian relief missions.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                playClick();
                setActiveCategory(cat);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                activeCategory === cat
                  ? 'bg-[#00E5FF] text-[#0B0F19] shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                  : 'bg-[#121829] text-slate-400 border border-[#2A3655] hover:text-white hover:border-[#00E5FF]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="hud-panel p-5 rounded-2xl bg-[#0e1424] border border-[#2A3655] hover:border-[#00E5FF]/60 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                {/* Visual Thumbnail Simulator */}
                <div className="w-full h-44 rounded-xl mb-4 bg-gradient-to-br from-[#17223b] via-[#0e172a] to-[#070b14] border border-[#2A3655]/60 flex flex-col justify-between p-3.5 relative overflow-hidden group-hover:border-[#00E5FF]/40 transition-colors">
                  <div className="flex items-center justify-between z-10">
                    <span
                      style={{ color: item.accent, borderColor: `${item.accent}66` }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#0B0F19]/80 border backdrop-blur-sm"
                    >
                      {item.tag}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 bg-[#0B0F19]/80 px-2 py-0.5 rounded">
                      {item.date}
                    </span>
                  </div>

                  <div className="z-10 flex items-center gap-1.5 text-xs font-mono text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-[#FF9E00]" />
                    <span className="truncate">{item.location}</span>
                  </div>

                  {/* Ambient Pattern */}
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#00e5ff_1px,transparent_1px)] [background-size:16px_16px]" />
                </div>

                <h3 className="font-display font-extrabold text-lg text-white group-hover:text-[#00E5FF] transition-colors mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#2A3655]/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>{item.category}</span>
                <span className="text-[#00E5FF] font-bold">JUAS Archive</span>
              </div>
            </div>
          ))}
        </div>

        {/* Previous Sponsors & Partners Strip */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#121829]/70 border border-[#2A3655] backdrop-blur-md">
          <div className="text-center mb-6">
            <span className="text-xs font-mono text-[#FF9E00] uppercase font-bold tracking-widest block mb-1">
              ESTEEMED COLLABORATORS
            </span>
            <h4 className="font-display font-bold text-xl text-white">
              Previous Sponsors & Partners
            </h4>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {PREVIOUS_SPONSORS.map((sponsor) => (
              <div
                key={sponsor.name}
                className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#2A3655]/60 text-center hover:border-[#00E5FF]/40 transition-colors"
              >
                <div className="font-display font-extrabold text-sm text-white">
                  {sponsor.name}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                  {sponsor.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
