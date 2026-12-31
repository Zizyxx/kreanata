'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/lib/translations';
import { navigateToSection, type ZSectionId } from '@/lib/zAxisNavigation';
import {
  KineticText,
  MagneticFillButton,
  SegmentedLanguageToggle,
} from '@/components/InteractiveButtons';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<ZSectionId>('home');
  const { language, setLanguage } = useLanguage();
  const t = translations[language].nav;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleActive = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: ZSectionId }>).detail;
      if (detail?.id) {
        setActiveSectionId(detail.id);
      }
    };
    window.addEventListener('zaxis:active', handleActive);
    return () => window.removeEventListener('zaxis:active', handleActive);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    navigateToSection(href);
  };

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_2px_20px_rgba(0,0,0,0.04)] py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between">
        {/* Left: Minimalist Studio Logo mark */}
        <motion.a
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#home');
          }}
          className="flex items-center gap-2.5 group"
        >
          <img
            src="https://res.cloudinary.com/xidvgvul/image/upload/w_480,c_limit,f_auto,q_auto/v1798691610/Kreanata_Lockup_Black_Transparent.webp"
            alt="Kreanata"
            className="h-7 sm:h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </motion.a>

        {/* Center: Desktop Navigation Links with Kinetic Roll & Gliding Active Dot */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-8">
          {t.links.map((link, idx) => {
            const isActive = activeSectionId === link.href.replace(/^#/, '');
            return (
              <motion.a
                key={`${link.href}-${language}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.94 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className={`group relative text-xs lg:text-sm transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${
                  isActive
                    ? 'text-black font-semibold'
                    : 'text-zinc-500 font-medium hover:text-black'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-dot"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="w-1.5 h-1.5 rounded-full bg-[#ffe600] ring-1 ring-black/70 shrink-0"
                  />
                )}
                <KineticText>{link.label}</KineticText>
              </motion.a>
            );
          })}
        </nav>

        {/* Right: Language Switcher (EN / ID) + Magnetic Start Project Pill CTA */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="hidden md:flex items-center gap-3.5"
        >
          <SegmentedLanguageToggle
            language={language}
            setLanguage={setLanguage}
            layoutId="nav-lang-desktop"
            size="sm"
          />

          <MagneticFillButton
            variant="dark"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            rightArrow="right"
            className="px-5 py-2 text-xs sm:text-sm"
          >
            {t.hire}
          </MagneticFillButton>
        </motion.div>

        {/* Mobile menu and mobile language switcher */}
        <div className="flex items-center gap-2 md:hidden">
          <SegmentedLanguageToggle
            language={language}
            setLanguage={setLanguage}
            layoutId="nav-lang-mobile-bar"
            size="xs"
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.86 }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-black rounded-lg focus:outline-none cursor-pointer hover:bg-zinc-100 transition-colors"
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileMenuOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="block"
                >
                  <X className="w-6 h-6" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -90, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="block"
                >
                  <Menu className="w-6 h-6" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white border-b border-zinc-200 px-6 py-6 shadow-xl overflow-hidden"
          >
            <div className="flex flex-col gap-3">
              {/* Mobile Language Switcher */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  {language === 'EN' ? 'Language' : 'Bahasa'}
                </span>
                <SegmentedLanguageToggle
                  language={language}
                  setLanguage={setLanguage}
                  layoutId="nav-lang-mobile-drawer"
                  size="md"
                  fullLabels
                />
              </div>

              {t.links.map((link) => {
                const isActive = activeSectionId === link.href.replace(/^#/, '');
                return (
                  <motion.a
                    key={`${link.href}-${language}`}
                    whileTap={{ x: 6, scale: 0.98 }}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href);
                    }}
                    className={`group flex items-center gap-2 text-left text-base py-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'font-bold text-black'
                        : 'font-semibold text-zinc-700 hover:text-black'
                    }`}
                  >
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-[#ffe600] ring-1 ring-black/60 shrink-0" />
                    )}
                    <KineticText>{link.label}</KineticText>
                  </motion.a>
                );
              })}

              <div className="mt-2">
                <MagneticFillButton
                  variant="dark"
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#contact');
                  }}
                  rightArrow="right"
                  fullWidth
                  className="py-3 text-sm"
                >
                  {t.hire}
                </MagneticFillButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
