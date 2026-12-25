import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const FAQSection = () => {
  const [openIdx, setOpenIdx] = useState(null);
  const { playClick } = useAudio();

  const faqs = [
    {
      q: 'When and where will Adventure Fest 3.0 take place?',
      a: 'Adventure Fest 3.0 is a 2-day program taking place from 29–30 January, 2027 at Jahangirnagar University campus, Savar, Dhaka. Starting and finishing lines for the Half Marathon (21.1K) and 10k Run are at the Central Shaheed Minar.',
    },
    {
      q: 'Who is eligible to register for the Half Marathon (21.1K) and 10k Run?',
      a: 'Adventure Fest 3.0 is open to all university and college students, seasoned runners, and amateur athletes nationwide. Both JU students (with subsidized campus rates) and general/non-JU participants are warmly welcome.',
    },
    {
      q: 'How does payment verification and automated confirmation work?',
      a: 'Send your registration fee directly via bKash (01705714078), Nagad (01348062433), or Bank/QR payment (Agrani Bank PLC, A/C No: 0200023212068, Number: 01813142266). Once you submit your Transaction ID and Sender Number, your registration is instantly stored in MongoDB and an automated confirmation email is sent to your registered email address with your digital Mission Pass.',
    },
    {
      q: 'What is included in the registration kit?',
      a: 'Every registered runner receives an official fest dry-fit t-shirt, custom commemorative brass medal (upon finishing), RFID timing pass, race bib, hot post-race breakfast, hydration electrolytes, and medical coverage.',
    },
    {
      q: 'Are Google Forms required to sign up?',
      a: 'No! All registrations are 100% on-site and save directly to MongoDB on our official platform. No external Google Forms or third-party links are used.',
    },
    {
      q: 'What environmental and wildlife protocols are enforced?',
      a: 'As Jahangirnagar University is an eco-sensitive haven for Siberian migratory birds and Golden Jackals (Foxes), the event motto is "Their Home, Our Responsibility". Strict Leave-No-Trace policies, designated waste collection points, and quiet zones around lakes are strictly maintained.',
    },
  ];

  const toggleFAQ = (idx) => {
    playClick();
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 bg-[#070A12] relative select-none">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182035] border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span>KNOWLEDGE BASE & GUIDELINES</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            FREQUENTLY ASKED <span className="text-neon-sunset">QUESTIONS</span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="hud-panel rounded-2xl border border-[#2A3655] overflow-hidden text-left transition-all"
              >
                <button
                  onClick={() => toggleFAQ(idx)}
                  className="w-full p-5 flex items-center justify-between text-left focus:outline-none"
                >
                  <span className="font-display font-extrabold text-base sm:text-lg text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#00E5FF] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-[#2A3655]/50 font-sans">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
