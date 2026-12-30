'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, MessageCircle, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/lib/translations';

interface FooterProps {
  zMode?: boolean;
}

export default function Footer({ zMode = false }: FooterProps) {
  const { language } = useLanguage();
  const t = translations[language].footer;

  const headlineGraphic = (
    <svg
      viewBox="0 0 1560 200"
      className={`w-full h-auto overflow-visible ${zMode ? 'max-h-[16vh]' : 'max-h-[35vh]'}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <text
        x="20"
        y="155"
        fill="#000000"
        fontWeight="700"
        fontSize="198"
        letterSpacing="-0.05em"
        style={{ fontFamily: 'var(--font-clash-display), system-ui, sans-serif' }}
      >
        work
      </text>

      <text
        x="580"
        y="155"
        fill="#ffe600"
        fontWeight="700"
        fontSize="198"
        letterSpacing="-0.05em"
        style={{ fontFamily: 'var(--font-clash-display), system-ui, sans-serif' }}
      >
        together.
      </text>
    </svg>
  );

  return (
    <footer
      id={zMode ? undefined : 'contact'}
      className={`relative overflow-hidden border-t border-zinc-100 ${
        zMode
          ? 'h-full w-full flex flex-col justify-center pt-16 pb-6 bg-transparent preserve-3d'
          : 'pt-10 pb-16 bg-white scroll-mt-24'
      }`}
    >
      {/* Giant "work together." Typography */}
      {zMode ? (
        <div className="w-full overflow-hidden py-2 select-none pointer-events-none flex items-center justify-center px-6">
          {headlineGraphic}
        </div>
      ) : (
        <motion.div
          variants={{
            hidden: { opacity: 0, scale: 0.94, y: 35, transition: { duration: 0.4, ease: 'easeIn' } },
            visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] } },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="w-full overflow-hidden py-6 sm:py-10 select-none pointer-events-none flex items-center justify-center px-2 sm:px-6"
        >
          {headlineGraphic}
        </motion.div>
      )}

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10 w-full">
        {/* Action Inquiry Section */}
        <div
          className={`border-t border-zinc-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
            zMode ? 'mt-4 pt-5' : 'mt-8 sm:mt-10 pt-12 gap-8'
          }`}
        >
          <div>
            <h3
              className={`font-display font-semibold sm:font-bold text-black tracking-tight ${
                zMode ? 'text-2xl lg:text-3xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              {t.inquiryTitle}
            </h3>
            <p className={`text-zinc-600 mt-1.5 max-w-lg ${zMode ? 'text-xs lg:text-sm' : 'text-sm sm:text-base mt-2'}`}>
              {t.inquirySubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:gap-4 shrink-0">
            <a
              href="https://wa.me/62895371127622?text=Halo%20Kreanata,%20saya%20tertarik%20untuk%20konsultasi%20proyek"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2.5 bg-black text-white hover:bg-[#ffe600] hover:text-black transition-all duration-300 rounded-full text-sm font-semibold tracking-tight shadow-md hover:shadow-lg cursor-pointer ${
                zMode ? 'px-6 py-2.5' : 'px-7 py-3.5'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              {t.chatWa}
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <a
              href="mailto:halo@kreanata.com?subject=Inquiry%20Project%20Kreanata"
              className={`inline-flex items-center gap-2 border border-zinc-300 hover:border-black rounded-full text-sm font-semibold text-black transition-colors ${
                zMode ? 'px-6 py-2.5' : 'px-7 py-3.5'
              }`}
            >
              <Mail className="w-4 h-4" />
              halo@kreanata.com
            </a>
          </div>
        </div>

        {/* Multi-Column Info Footer */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 border-t border-zinc-100 text-xs sm:text-sm text-zinc-600 ${
            zMode ? 'gap-6 mt-6 pt-6' : 'gap-8 mt-16 pt-12'
          }`}
        >
          <div>
            <div className="mb-3">
              <img
                src="https://res.cloudinary.com/xidvgvul/image/upload/w_480,c_limit,f_auto,q_auto/v1798642616/Kreanata_Lockup_Black_Transparent.png"
                alt="Kreanata"
                className="h-7 w-auto object-contain"
              />
            </div>
            <p className="leading-relaxed text-zinc-500">{t.studioDesc}</p>
          </div>

          <div>
            <div className="font-bold text-black mb-2.5 uppercase tracking-wider text-xs">
              {t.expertiseTitle}
            </div>
            <ul className="space-y-1.5 text-zinc-500">
              {t.expertiseItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-bold text-black mb-2.5 uppercase tracking-wider text-xs">
              {t.studioBaseTitle}
            </div>
            <p className="text-zinc-500 flex items-start gap-2">
              <MapPin className="w-4 h-4 shrink-0 text-zinc-800 mt-0.5" />
              <span>{t.studioBaseText}</span>
            </p>
            <p className="text-zinc-500 mt-2">{t.studioHours}</p>
          </div>

          <div>
            <div className="font-bold text-black mb-2.5 uppercase tracking-wider text-xs">
              {t.socialsTitle}
            </div>
            <div className="flex flex-wrap gap-3 font-semibold text-zinc-700">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black transition-colors"
              >
                Instagram <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black transition-colors"
              >
                YouTube <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black transition-colors"
              >
                LinkedIn <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
              </a>
              <a
                href="https://behance.net"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black transition-colors"
              >
                Behance <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div
          className={`border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400 ${
            zMode ? 'mt-6 pt-4' : 'mt-16 pt-8'
          }`}
        >
          <p>© 2025 Kreanata Studio. {t.rights}</p>
          <p className="font-medium text-zinc-500">{t.copyrightDesc}</p>
        </div>
      </div>
    </footer>
  );
}
