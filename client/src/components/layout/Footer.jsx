import React from 'react';
import { Mail, Phone, MapPin, Heart, ShieldCheck, Terminal, Award } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#070A12] border-t border-[#2A3655]/60 pt-16 pb-12 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#2A3655]/50 text-left">
          {/* Col 1: Club Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logos/fest-logo.jpeg"
                alt="Adventure Fest 3.0 Logo"
                className="w-10 h-10 rounded-xl object-cover border border-[#00E5FF]/40 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
              />
              <img
                src="/logos/fest-logo2.jpeg"
                alt="JUAS Wildlife Emblem"
                className="w-10 h-10 rounded-xl object-cover border border-[#FF9E00]/40 shadow-[0_0_12px_rgba(255,158,0,0.3)]"
              />
              <div>
                <span className="font-display font-black text-lg text-white block">
                  ADVENTURE FEST 3.0
                </span>
                <span className="text-[10px] font-mono text-[#00E5FF] tracking-wider uppercase block">
                  JUAS OFFICIAL
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Organized by <strong>Jahangirnagar University Adventure Society (JUAS)</strong>. Dedicated to outdoor expedition, high-altitude summits, environmental conservation, and wildlife stewardship.
            </p>
            <div className="text-[11px] font-mono text-[#FF9E00] font-bold">
              OFFICIAL MOTTO: "Their Home, Our Responsibility"
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              Event Navigation
            </h4>
            <ul className="space-y-2 text-xs font-sans text-slate-300">
              <li>
                <a href="#register-segments" className="hover:text-[#00E5FF] transition-colors font-semibold text-[#FF9E00]">
                  Direct Segment Registration
                </a>
              </li>
              <li>
                <a href="#segments" className="hover:text-[#00E5FF] transition-colors">
                  Quests & Pricing Matrix (21.1K & 10k Run)
                </a>
              </li>
              <li>
                <a href="#schedule" className="hover:text-[#00E5FF] transition-colors">
                  3-Day Schedule & Venues (28–30 Jan 2027)
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#00E5FF] transition-colors">
                  Memories & Legacy Gallery
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#00E5FF] transition-colors">
                  Participant FAQ & Rules
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Coordinates & Official Contacts */}
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              Basecamp & Contacts
            </h4>
            <div className="space-y-2.5 text-xs text-slate-300 font-sans">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FF9E00] shrink-0 mt-0.5" />
                <span>Central Shaheed Minar & Zahir Raihan Auditorium, Jahangirnagar University, Savar, Dhaka</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#00E5FF] shrink-0" />
                <a href="mailto:connect.juas@gmail.com" className="hover:text-[#00E5FF] transition-colors font-mono font-bold">
                  connect.juas@gmail.com
                </a>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#FF2A85] shrink-0 mt-0.5" />
                <div className="font-mono text-[11px] space-y-0.5">
                  <div>President: Imdadul Haque Parves (+880 1705-714078)</div>
                  <div>General Sec: Indronil Das (+880 1315-605260)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Col 4: Platform Architecture */}
          <div className="p-4 rounded-2xl bg-[#121829] border border-[#2A3655]">
            <div className="flex items-center gap-2 text-xs font-mono text-[#10B981] font-bold mb-2">
              <Terminal className="w-4 h-4" />
              <span>SYSTEM ARCHITECTURE</span>
            </div>
            <div className="space-y-1.5 text-[11px] font-mono text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Database:</span>
                <span className="text-white">MongoDB Direct (Pool 50)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cache / Limit:</span>
                <span className="text-[#FF9E00]">Redis Distributed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Capacity:</span>
                <span className="text-[#00E5FF]">1,000+ Concurrent Users</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Confirmation:</span>
                <span className="text-[#10B981]">Automated Email Service</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div>
            © 2027 Jahangirnagar University Adventure Society (JUAS). All Rights Reserved.
          </div>
          <div className="flex items-center gap-1">
            <span>Engineered for outdoor spirits with</span>
            <Heart className="w-3.5 h-3.5 text-[#FF2A85] fill-[#FF2A85] inline" />
            <span>at Jahangirnagar University</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
