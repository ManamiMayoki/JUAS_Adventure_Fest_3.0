import React, { useState } from 'react';
import { Camera, MapPin, Calendar, Heart, Award, Sparkles, ExternalLink, X, ZoomIn } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

const GALLERY_ITEMS = [
  {
    id: 1,
    title: 'Adventure Fest Torch Rally & Flag-Off',
    category: 'Adventure Fest 2.0',
    date: 'February 2024',
    location: 'Central Shaheed Minar, JU',
    description: 'Electrifying torch rally kickstarting the campus festival under the night sky with hundreds of enthusiastic torchbearers.',
    tag: 'FEST HIGHLIGHT',
    accent: '#FF9E00',
    image: '/assets/gallery/JUAS%20Adventure%20Fest%203.0.pdf_20261129_214121_0000.jpg.jpeg',
  },
  {
    id: 2,
    title: 'Campus Marathon & Mass Sprint Start',
    category: 'Marathons',
    date: 'July 2025',
    location: 'Shaheed Minar → Dairy Gate Loop',
    description: 'Commemorative campus marathon honoring youth athletic endurance with hundreds of student and guest athletes.',
    tag: '7.36 KM RUN',
    accent: '#00E5FF',
    image: '/assets/gallery/FB_IMG_1794994517770.jpg.jpeg',
  },
  {
    id: 3,
    title: 'Annapurna Circuit & High Altitude Summit',
    category: 'Peak Expeditions & Camping',
    date: 'October 2024',
    location: 'Thorong La Pass (5,416m), Nepal',
    description: 'JUAS high-altitude mountaineering team unfurling the official expedition flag on the roof of the Himalayas.',
    tag: 'HIMALAYA SUMMIT',
    accent: '#FF2A85',
    image: '/assets/gallery/WhatsApp%20Image%202026-11-29%20at%2021.48.57.jpeg',
  },
  {
    id: 4,
    title: 'Red-Brick Trail Runners & Finish Line',
    category: 'Marathons',
    date: '16 December 2025',
    location: 'Central Field & Lake Trails',
    description: 'Victory Day marathon uniting campus athletes and runners from across Dhaka division in celebration of fitness and freedom.',
    tag: 'ANNUAL RACE',
    accent: '#10B981',
    image: '/assets/gallery/FB_IMG_1794994625343.jpg.jpeg',
  },
  {
    id: 5,
    title: 'Wilderness Bivouac & Lakeside Campfire',
    category: 'Peak Expeditions & Camping',
    date: 'Winter 2024',
    location: 'Taragonj Wildlife Lake Boundary',
    description: 'Traditional outdoor bushcraft camp with bivouac shelters, knot craft drills, stargazing lore, and acoustic fireside jam.',
    tag: 'CAMPFIRE LORE',
    accent: '#FF9E00',
    image: '/assets/gallery/WhatsApp%20Image%202026-11-29%20at%2021.48.58.jpeg',
  },
  {
    id: 6,
    title: 'Meghalaya Caving & Waterfall Rappelling',
    category: 'Peak Expeditions & Camping',
    date: 'April 2024',
    location: 'Cherrapunji & Mawmluh Caves',
    description: 'Technical spelunking and vertical waterfall rappelling expedition navigating subterranean limestone waterways.',
    tag: 'EXPEDITION',
    accent: '#00E5FF',
    image: '/assets/gallery/WhatsApp%20Image%202026-11-29%20at%2021.48.59(1).jpeg',
  },
  {
    id: 7,
    title: 'Thanchi & Bandarban Indigenous Relief',
    category: 'Social Work',
    date: 'January 2025',
    location: 'Remote Indigenous Hamlets, Thanchi',
    description: 'Distribution of warm clothes, winter aid, medicine, and survival stationery in deep southeastern hill tract hamlets.',
    tag: 'HILL TRACTS AID',
    accent: '#10B981',
    image: '/assets/gallery/FB_IMG_1795967021789.jpg.jpeg',
  },
  {
    id: 8,
    title: 'Podium Felicitations & Trophy Ceremony',
    category: 'Adventure Fest 2.0',
    date: 'February 2024',
    location: 'Zahir Raihan Auditorium Plaza',
    description: 'Celebrating marathon champions, treasure hunt navigators, and photography contest laureates with brass medals and prizes.',
    tag: 'CHAMPIONS PODIUM',
    accent: '#FF9E00',
    image: '/assets/gallery/FB_IMG_1795967105337.jpg.jpeg',
  },
  {
    id: 9,
    title: 'Grand Open-Air Concert at Muktomoncho',
    category: 'Adventure Fest 2.0',
    date: 'February 2024',
    location: 'Selim Al Deen Muktomoncho',
    description: 'Massive open-air festival finale featuring energetic underground indie rock bands and amphitheater celebration.',
    tag: 'CONCERT FINALE',
    accent: '#FF2A85',
    image: '/assets/gallery/FB_IMG_1795967157862.jpg.jpeg',
  },
  {
    id: 10,
    title: 'Sylvan Lake Trail Explorers & Birdwatchers',
    category: 'Peak Expeditions & Camping',
    date: 'Winter 2024',
    location: 'Lakeside Bird Sanctuary Trails',
    description: 'Nature-watchers and field photographers capturing the graceful flight paths of Himalayan migratory guests.',
    tag: 'WILDLIFE EXPEDITION',
    accent: '#00E5FF',
    image: '/assets/gallery/FB_IMG_1795967224931.jpg.jpeg',
  },
  {
    id: 11,
    title: 'Flash Flood Disaster Response & Clean Water Relief',
    category: 'Social Work',
    date: 'August 2024',
    location: 'Feni & Chittagong Hill Tracts',
    description: 'Emergency rubber boat rescue teams and clean water filtration units deployed on rapid response volunteer missions.',
    tag: 'DISASTER RELIEF',
    accent: '#10B981',
    image: '/assets/gallery/FB_IMG_1795967234535.jpg.jpeg',
  },
  {
    id: 12,
    title: 'Marathon Runners Packing Central Field',
    category: 'Marathons',
    date: 'December 2025',
    location: 'Central Field, JU Campus',
    description: 'Hundreds of spirited athletes warming up on the central green ahead of the 10K and 21.1K cross-campus circuits.',
    tag: 'ATHLETIC SPIRIT',
    accent: '#FF9E00',
    image: '/assets/gallery/FB_IMG_1794994664815.jpg.jpeg',
  },
];

const PREVIOUS_SPONSORS = [
  {
    name: 'Septex',
    role: 'Official Apparel Partner',
    logo: '/logos/sponsors/septex.svg',
    accent: '#00E5FF',
  },
  {
    name: 'Aktive+',
    role: 'Hydration & Nutrition',
    logo: '/logos/sponsors/aktive.svg',
    accent: '#10B981',
  },
  {
    name: 'Tackyte',
    role: 'Technical Gear',
    logo: '/logos/sponsors/tackyte.svg',
    accent: '#FF9E00',
  },
  {
    name: 'Outdoors BD',
    role: 'Adventure Equipment',
    logo: '/logos/sponsors/outdoors-bd.svg',
    accent: '#10B981',
  },
  {
    name: 'Bombay Sweets',
    role: 'Refreshment Partner',
    logo: '/logos/sponsors/bombay-sweets.svg',
    accent: '#E11D48',
  },
  {
    name: 'Everest',
    role: 'Expedition Partner',
    logo: '/logos/sponsors/everest.svg',
    accent: '#00E5FF',
  },
  {
    name: 'Channel 24',
    role: 'Broadcast Media',
    logo: '/logos/sponsors/channel24.svg',
    accent: '#EF4444',
  },
  {
    name: 'Sunquick',
    role: 'Beverage Partner',
    logo: '/logos/sponsors/sunquick.svg',
    accent: '#F59E0B',
  },
  {
    name: 'Bruvana',
    role: 'Energy Drink',
    logo: '/logos/sponsors/bruvana.svg',
    accent: '#84CC16',
  },
];

export const MemoriesGallery = () => {
  const [activeCategory, setActiveCategory] = useState('All Memories');
  const [selectedImage, setSelectedImage] = useState(null);
  const { playClick, playHover } = useAudio();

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
              onClick={() => {
                playClick();
                setSelectedImage(item);
              }}
              onMouseEnter={playHover}
              className="hud-panel p-4 sm:p-5 rounded-2xl bg-[#0e1424] border border-[#2A3655] hover:border-[#00E5FF]/60 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group cursor-pointer"
            >
              <div>
                {/* Visual Photo Card with Image */}
                <div className="w-full h-52 rounded-xl mb-4 relative overflow-hidden group-hover:border-[#00E5FF]/60 transition-colors border border-[#2A3655]/60 bg-[#070b14]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-transparent to-[#0B0F19]/60 pointer-events-none" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
                    <span
                      style={{ color: item.accent, borderColor: `${item.accent}66` }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#0B0F19]/85 border backdrop-blur-sm"
                    >
                      {item.tag}
                    </span>
                    <span className="text-[10px] font-mono text-slate-300 bg-[#0B0F19]/85 px-2 py-0.5 rounded border border-[#2A3655]/40 backdrop-blur-sm">
                      {item.date}
                    </span>
                  </div>

                  {/* Bottom Location Indicator & Zoom Hint */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none text-xs font-mono text-slate-200">
                    <div className="flex items-center gap-1.5 truncate bg-[#0B0F19]/80 px-2 py-1 rounded backdrop-blur-sm">
                      <MapPin className="w-3.5 h-3.5 text-[#FF9E00] shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <div className="bg-[#0B0F19]/80 p-1 rounded backdrop-blur-sm group-hover:text-[#00E5FF] transition-colors">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </div>
                  </div>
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

        {/* Lightbox Modal */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-50 bg-[#0B0F19]/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div
              className="relative max-w-4xl w-full bg-[#121829] border border-[#2A3655] rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,229,255,0.2)] p-4 sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-[#0B0F19]/80 text-slate-300 hover:text-white border border-[#2A3655] z-10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="max-h-[70vh] overflow-hidden rounded-2xl flex items-center justify-center bg-black/50 mb-4">
                <img
                  src={selectedImage.image}
                  alt={selectedImage.title}
                  className="max-h-[65vh] w-auto max-w-full object-contain rounded-xl"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#2A3655] pt-3">
                <div>
                  <h3 className="font-display font-black text-lg text-white">
                    {selectedImage.title}
                  </h3>
                  <p className="text-xs text-slate-300 font-sans mt-0.5">
                    {selectedImage.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-slate-400">
                  <MapPin className="w-4 h-4 text-[#FF9E00]" />
                  <span>{selectedImage.location}</span>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Previous Sponsors & Partners Showcase with Logos */}
        <div className="p-6 sm:p-10 rounded-3xl bg-[#121829]/80 border border-[#2A3655] backdrop-blur-md relative overflow-hidden mt-12 shadow-[0_0_35px_rgba(0,0,0,0.4)]">
          <div className="text-center mb-8">
            <span className="text-xs font-mono text-[#FF9E00] uppercase font-bold tracking-widest block mb-1">
              ESTEEMED COLLABORATORS
            </span>
            <h4 className="font-display font-black text-2xl sm:text-3xl text-white">
              Previous Sponsors & Partners
            </h4>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 font-mono">
              Proudly collaborating with our trusted technical gear, hydration, nutrition, and broadcast partners.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {PREVIOUS_SPONSORS.map((sponsor) => (
              <div
                key={sponsor.name}
                className="hud-panel p-4 rounded-2xl bg-[#0B0F19] border border-[#2A3655] hover:border-[#00E5FF]/70 hover:shadow-[0_0_25px_rgba(0,229,255,0.2)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-between text-center group cursor-default"
              >
                {/* Logo Display Area */}
                <div className="w-full h-16 flex items-center justify-center p-2 mb-3 rounded-xl bg-[#121829]/90 border border-[#2A3655]/60 group-hover:border-[#00E5FF]/40 transition-colors">
                  <img
                    src={sponsor.logo}
                    alt={`${sponsor.name} Logo`}
                    className="max-h-12 max-w-[90%] object-contain filter group-hover:brightness-110 transition-all drop-shadow-[0_0_8px_rgba(255,255,255,0.15)]"
                    loading="lazy"
                  />
                </div>

                <div className="w-full">
                  <div className="font-display font-bold text-sm text-white group-hover:text-[#00E5FF] transition-colors truncate">
                    {sponsor.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                    {sponsor.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
