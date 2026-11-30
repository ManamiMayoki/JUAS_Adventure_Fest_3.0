import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Compass, Flag, Phone, Mail, Award, CheckCircle } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const CampusMapSchedule = () => {
  const [activeDay, setActiveDay] = useState(1);
  const { playClick } = useAudio();

  const timelineDay1 = [
    {
      time: '09:00 AM – 10:30 AM',
      title: 'Grand Inauguration & Colorful Campus Rally',
      location: 'Central Shaheed Minar → Ending at Zahir Raihan Auditorium',
      desc: 'Official flag-off of Adventure Fest 3.0 with club marshals, administration, and university students across campus red-brick corridors.',
      tag: 'CEREMONY',
    },
    {
      time: '11:00 AM – 06:00 PM',
      title: '3-Day Photography Exhibition & Travel Story Competition',
      location: 'Zahir Raihan Auditorium Hall & Corridor',
      desc: 'Exhibition of Siberian migratory birds and travel chronicles by leading outdoor photographers and youth adventurers.',
      tag: 'EXHIBITION',
    },
    {
      time: '12:00 PM',
      title: 'JUAS Annual Magazine Unveiling',
      location: 'Zahir Raihan Auditorium Hall',
      desc: 'Official release of the annual adventure gazette covering high-altitude Himalayan summits and environmental conservation lore.',
      tag: 'PUBLICATION',
    },
    {
      time: '02:30 PM – 05:30 PM',
      title: 'Treasure Hunt (Preliminary Round)',
      location: 'Campus Perimeter, Heritage Ruins & Botanical Trails',
      desc: 'Participating squads solve encrypted riddles and seek campus checkpoints to qualify for the Day 2 Maze Run finals.',
      tag: 'TACTICAL',
    },
    {
      time: '03:00 PM – 06:00 PM',
      title: 'Outdoor Life-Skills Workshop & Adventure Gear Display',
      location: 'Zahir Raihan Auditorium Outdoor Premises',
      desc: 'Hands-on training in knots, emergency bivy setup, navigation compass reading, and modern mountaineering gear demonstration.',
      tag: 'WORKSHOP',
    },
  ];

  const timelineDay2 = [
    {
      time: '10:00 AM – 01:00 PM',
      title: 'Open Discussion & Adventure Seminar',
      location: 'Zahir Raihan Auditorium',
      desc: 'Keynote interactive talks with legendary mountaineers and adventurers including Ikramul Hasan Shakil, Babar Ali, and Intiaz Mahmud.',
      tag: 'SEMINAR',
    },
    {
      time: '02:00 PM – 05:00 PM',
      title: 'Maze Run (Treasure Hunt Final Round)',
      location: 'Campus Forest Maze & Selim Al Deen Muktomoncho Arena',
      desc: 'Final showdown for qualified treasure hunt squads navigating complex obstacles and time-locked cipher stages.',
      tag: 'FINALS',
    },
    {
      time: '04:00 PM – 07:00 PM',
      title: 'Marathon Runner Expo & RFID BIB Kit Collection',
      location: 'Central Shaheed Minar Pavilion',
      desc: 'Official check-in, runner kit distribution, dry-fit t-shirt collection, and pre-race technical briefing for all 21.1K and 10k Run athletes.',
      tag: 'RUNNER EXPO',
    },
  ];

  const timelineDay3 = [
    {
      time: '05:30 AM – 06:00 AM',
      title: 'Marathon Reporting & RFID Timing Chip Check-in',
      location: 'Central Shaheed Minar Ground',
      desc: 'Muster for all Half Marathon (21.1K) and 10k Run athletes. Final medical briefing and warm-up session.',
      tag: 'LOGISTICS',
    },
    {
      time: '06:00 AM',
      title: 'Half Marathon (21.1K) Flag-Off',
      location: 'Route: Shaheed Minar → Chowrongi → Chobi Chattar → Botanical Garden → Selim Al Deen Muktomoncho',
      desc: 'Premier 21.1K endurance race along the scenic lake banks, bird observatories, and undulating campus roads.',
      tag: '21.1K RACE',
    },
    {
      time: '06:45 AM',
      title: '10k Run Flag-Off',
      location: 'Route: Shaheed Minar Loop & Lake Corridor',
      desc: 'Strictly timed 10k Run navigating red-brick alleys and tranquil water bodies under morning mist.',
      tag: '10k RUN',
    },
    {
      time: '09:30 AM – 11:00 AM',
      title: 'Finisher Breakfast & Medal Presentation',
      location: 'Central Shaheed Minar Pavilion',
      desc: 'Nutritious hot breakfast and custom brass medals awarded to all official 21.1K & 10k Run finishers.',
      tag: 'CEREMONY',
    },
    {
      time: '03:30 PM – 06:00 PM',
      title: 'Prize Giving Ceremony & Champion Trophies',
      location: 'Selim Al Deen Muktomoncho',
      desc: 'Grand awarding of podium finishers for Half Marathon (21.1K), 10k Run, Treasure Hunt & Maze Run, and Photo Competition.',
      tag: 'AWARDS',
    },
    {
      time: '06:30 PM – 10:00 PM',
      title: 'Grand Cultural Night & Concert',
      location: 'Selim Al Deen Muktomoncho',
      desc: 'Celebration of youth, nature, and adventure with live musical performances and campus fellowship under the winter stars.',
      tag: 'GALA',
    },
  ];

  const getTimeline = () => {
    if (activeDay === 1) return timelineDay1;
    if (activeDay === 2) return timelineDay2;
    return timelineDay3;
  };

  return (
    <section id="schedule" className="py-20 bg-[#070A12] relative select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182035] border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-3">
            <Compass className="w-3.5 h-3.5 text-[#FF9E00]" />
            <span>3-DAY FESTIVAL ITINERARY // 28–30 JANUARY 2027</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            CAMPUS <span className="text-neon-sunset">SCHEDULE & VENUES</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Organized across Jahangirnagar University campus by Jahangirnagar University Adventure Society (JUAS).
          </p>
        </div>

        {/* Key Venues Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="hud-panel p-4 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[#00E5FF]/10 text-[#00E5FF] shrink-0 border border-[#00E5FF]/30">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-[#00E5FF]">START / FINISH LINE</div>
              <div className="font-display font-bold text-white text-sm mt-0.5">Central Shaheed Minar</div>
              <p className="text-[11px] text-slate-400 mt-1">Marathon flag-off, kit distribution point, and runner muster.</p>
            </div>
          </div>

          <div className="hud-panel p-4 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[#FF9E00]/10 text-[#FF9E00] shrink-0 border border-[#FF9E00]/30">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-[#FF9E00]">EXPO & WORKSHOPS</div>
              <div className="font-display font-bold text-white text-sm mt-0.5">Zahir Raihan Auditorium</div>
              <p className="text-[11px] text-slate-400 mt-1">Photography exhibition, life-skills workshop & adventure gear display.</p>
            </div>
          </div>

          <div className="hud-panel p-4 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[#FF2A85]/10 text-[#FF2A85] shrink-0 border border-[#FF2A85]/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-[#FF2A85]">CEREMONY & CONCERT</div>
              <div className="font-display font-bold text-white text-sm mt-0.5">Selim Al Deen Muktomoncho</div>
              <p className="text-[11px] text-slate-400 mt-1">Podium prize distribution and grand open-air cultural concert.</p>
            </div>
          </div>
        </div>

        {/* 3-Day Switcher Tabs */}
        <div className="flex justify-center gap-3 mb-10 flex-wrap">
          {[
            { day: 1, label: 'DAY 1: 28 JAN 2027', sub: 'Inauguration, Expo & Treasure Hunt' },
            { day: 2, label: 'DAY 2: 29 JAN 2027', sub: 'Maze Finals, Seminar & Gear Expo' },
            { day: 3, label: 'DAY 3: 30 JAN 2027', sub: '21.1K & 10k Run + Grand Concert' },
          ].map((d) => (
            <button
              key={d.day}
              onClick={() => {
                playClick();
                setActiveDay(d.day);
              }}
              className={`px-5 py-3 rounded-2xl text-xs font-mono transition-all text-left ${
                activeDay === d.day
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF9E00] text-[#0B0F19] font-bold shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                  : 'bg-[#121829] text-slate-400 border border-[#2A3655] hover:text-white hover:border-slate-500'
              }`}
            >
              <div className="font-bold">{d.label}</div>
              <div className="text-[10px] opacity-80">{d.sub}</div>
            </button>
          ))}
        </div>

        {/* Timeline Items */}
        <div className="max-w-4xl mx-auto space-y-4">
          {getTimeline().map((item, idx) => (
            <div
              key={idx}
              className="hud-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-[#00E5FF] hover:border-l-[#FF9E00] transition-colors bg-[#0B0F19]"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#121829] border border-[#2A3655] text-[#00E5FF] font-mono text-xs font-bold shrink-0 min-w-[130px] text-center">
                  <Clock className="w-4 h-4 mb-1 mx-auto text-[#FF9E00]" />
                  <span>{item.time}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#182035] text-[#FF2A85] border border-[#2A3655] font-bold">
                      {item.tag}
                    </span>
                    <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#FF9E00]" />
                      <span>{item.location}</span>
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Official Contacts Box */}
        <div className="mt-12 p-6 rounded-2xl bg-[#0B0F19] border border-[#2A3655] max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-300">
            <Mail className="w-4 h-4 text-[#00E5FF]" />
            <span>Official Email: <a href="mailto:connect.juas@gmail.com" className="text-[#00E5FF] hover:underline font-bold">connect.juas@gmail.com</a></span>
          </div>
          <div className="flex items-center gap-4 text-slate-300 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#FF9E00]" />
              <span>President: <strong>+880 1705-714078</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#FF2A85]" />
              <span>General Secretary: <strong>+880 1315-605260</strong></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
