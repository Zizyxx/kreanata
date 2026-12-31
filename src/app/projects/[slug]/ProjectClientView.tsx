'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, MapPin, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { type PortfolioCategory, type PortfolioProject, portfolioCategories } from '@/lib/portfolioData';
import { getPreviewImageUrl, getFullResImageUrl } from '@/lib/imageOptimization';
import {
  BorderSweepButton,
  KineticArrow,
  KineticText,
  MagneticFillButton,
  SegmentedLanguageToggle,
} from '@/components/InteractiveButtons';

interface Props {
  category: PortfolioCategory;
}

function getSafeExternalUrl(url?: string): string {
  if (!url) return '#';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // fallback to safe anchor
  }
  return '#';
}

export default function ProjectClientView({ category }: Props) {
  const { language, setLanguage } = useLanguage();
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [photoFilter, setPhotoFilter] = useState<'photoshoot' | 'dokumentasi' | 'all'>('photoshoot');

  const isPhoto = category.slug === 'fotografi' || category.slug === 'photography';
  const isVideo = category.slug === 'videografi' || category.slug === 'videography';
  const isWebsite = category.slug === 'website';
  const [activeTheaterVideo, setActiveTheaterVideo] = useState<PortfolioProject | null>(null);
  const theaterRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Stop video & audio playback instantly and close theater mode
  const closeTheater = useCallback(() => {
    if (iframeRef.current) {
      try {
        iframeRef.current.contentWindow?.postMessage(
          '{"event":"command","func":"stopVideo","args":""}',
          'https://www.youtube-nocookie.com'
        );
      } catch {}
      iframeRef.current.src = 'about:blank';
    }
    setActiveTheaterVideo(null);
  }, []);

  useEffect(() => {
    if (activeTheaterVideo && theaterRef.current) {
      theaterRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeTheaterVideo]);

  // Automatically terminate video playback and close theater mode
  // when navigating away, using browser back button, switching tabs, or unmounting
  useEffect(() => {
    const handleLeave = () => {
      closeTheater();
    };

    window.addEventListener('popstate', handleLeave);
    window.addEventListener('pagehide', handleLeave);
    window.addEventListener('beforeunload', handleLeave);

    return () => {
      closeTheater();
      window.removeEventListener('popstate', handleLeave);
      window.removeEventListener('pagehide', handleLeave);
      window.removeEventListener('beforeunload', handleLeave);
    };
  }, [closeTheater]);

  // Filter projects for photography pillar
  const displayedProjects = isPhoto
    ? category.projects.filter((p) => photoFilter === 'all' || p.categoryType === photoFilter)
    : category.projects;

  // Handle keyboard events (Escape, Left, Right)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeTheaterVideo) {
          closeTheater();
        } else if (selectedProject) {
          setSelectedProject(null);
        }
      } else if (isPhoto && selectedProject) {
        if (e.key === 'ArrowLeft') {
          const currIdx = displayedProjects.findIndex((p) => p.id === selectedProject.id);
          const prevIdx = (currIdx - 1 + displayedProjects.length) % displayedProjects.length;
          setSelectedProject(displayedProjects[prevIdx]);
        } else if (e.key === 'ArrowRight') {
          const currIdx = displayedProjects.findIndex((p) => p.id === selectedProject.id);
          const nextIdx = (currIdx + 1) % displayedProjects.length;
          setSelectedProject(displayedProjects[nextIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTheaterVideo, selectedProject, isPhoto, displayedProjects, closeTheater]);

  // Canonical active pillars for cross-navigation
  const canonicalSlugs = ['fotografi', 'videografi', 'website'];
  const normalizedSlug =
    category.slug === 'photography'
      ? 'fotografi'
      : category.slug === 'videography'
      ? 'videografi'
      : category.slug;
  const otherCategories = canonicalSlugs
    .filter((s) => s !== normalizedSlug)
    .map((s) => portfolioCategories[s]);

  return (
    <div className="relative min-h-screen bg-white text-zinc-950 selection:bg-[#ffe600] selection:text-black">
      {/* Sticky Header with Breadcrumb & Back Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between">
          {/* Left: Logo & Breadcrumbs */}
          <div className="flex items-center gap-3 sm:gap-6">
            <Link href="/" onClick={closeTheater} className="flex items-center group">
              <img
                src="https://res.cloudinary.com/xidvgvul/image/upload/w_128,c_limit,f_auto,q_auto/v1798691609/Kreanata_IconPlus_Yellow_Transparent.webp"
                alt="Kreanata"
                className="h-7 w-7 object-contain transition-transform duration-300 group-hover:scale-105 sm:hidden"
              />
              <img
                src="https://res.cloudinary.com/xidvgvul/image/upload/w_480,c_limit,f_auto,q_auto/v1798691610/Kreanata_Lockup_Black_Transparent.webp"
                alt="Kreanata"
                className="hidden sm:block h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            <span className="text-zinc-300 hidden sm:inline">/</span>

            <nav className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-zinc-500">
              <Link href="/#projects" onClick={closeTheater} className="hover:text-black transition-colors hidden sm:inline">
                {language === 'EN' ? 'Projects' : 'Proyek'}
              </Link>
              <span className="hidden sm:inline">/</span>
              <span className="text-black font-semibold uppercase tracking-wider text-[10px] sm:text-xs bg-zinc-100 px-2.5 py-0.5 rounded-full">
                {category.title[language]}
              </span>
            </nav>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Language Switcher */}
            <SegmentedLanguageToggle
              language={language}
              setLanguage={setLanguage}
              layoutId="project-lang-toggle"
              size="sm"
            />

            {/* Back to Home Button */}
            <BorderSweepButton
              variant="light"
              asLink
              href="/#projects"
              onClick={closeTheater}
              leftArrow="left"
              title={language === 'EN' ? 'Back to Home' : 'Kembali'}
              labelClassName="hidden md:inline-flex"
              className="text-xs sm:text-sm p-2 sm:px-4 sm:py-2"
            >
              {language === 'EN' ? 'Back' : 'Kembali'}
            </BorderSweepButton>

            {/* CTA Button */}
            <MagneticFillButton
              variant="dark"
              href="https://wa.me/62895371127622?text=Halo%20Kreanata,%20saya%20tertarik%20dengan%20layanan%20portofolio%20ini"
              target="_blank"
              rel="noopener noreferrer"
              leftIcon={<MessageCircle className="w-3.5 h-3.5" />}
              title={language === 'EN' ? 'Start Project' : 'Mulai Proyek'}
              labelClassName="hidden sm:inline-flex"
              className="px-3.5 sm:px-5 py-2 text-xs"
            >
              {language === 'EN' ? 'Start Project' : 'Mulai Proyek'}
            </MagneticFillButton>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-24">
        {/* Category Hero Banner */}
        <div className="relative border-b border-zinc-200 pb-10 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 mb-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-xs font-bold text-black uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#ffe600]" />
              {category.badge[language]}
            </span>
            <span className="text-zinc-400 text-xs hidden sm:inline uppercase tracking-widest font-mono">
              PILAR {category.number} / 03
            </span>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-8"
            >
              {/* Title strictly "Fotografi" / "Photography" */}
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-black tracking-tight leading-[1.08]">
                {category.title[language]}
              </h1>
              <p className="mt-6 text-base sm:text-xl text-zinc-600 leading-relaxed max-w-2xl">
                {category.subtitle[language]}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="lg:col-span-4 bg-zinc-50 border border-zinc-200 rounded-2xl p-6"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-black mb-2">
                {language === 'EN' ? 'Scope of Production' : 'Standar Produksi'}
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                {category.overview[language]}
              </p>
              <div className="mt-4 pt-4 border-t border-zinc-200 flex items-center gap-2 text-xs font-semibold text-zinc-800">
                <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
                <span>Jakarta & Jabodetabek</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Section Header & Sub-Category Filters */}
        <div className="mt-10 sm:mt-18 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
              {language === 'EN' ? 'Curated Visual Archive' : 'Katalog Karya Pilihan'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              {isVideo
                ? (language === 'EN' ? `Displaying ${displayedProjects.length} video productions` : `Menampilkan ${displayedProjects.length} karya video`)
                : isPhoto
                ? (language === 'EN' ? `Displaying ${displayedProjects.length} photographs` : `Menampilkan ${displayedProjects.length} foto pilihan`)
                : (language === 'EN' ? `Displaying ${displayedProjects.length} projects` : `Menampilkan ${displayedProjects.length} proyek pilihan`)}
            </p>
          </div>

          {/* 2 Kategori Khusus Fotografi: Photoshoot & Dokumentasi (Responsive Segmented Control) */}
          {isPhoto ? (
            <div className="w-full md:w-auto p-1 bg-zinc-100 rounded-2xl md:rounded-full border border-zinc-200/90 shadow-xs flex items-center">
              {(
                [
                  { value: 'photoshoot', label: 'Photoshoot', pad: 'px-3 sm:px-6' },
                  {
                    value: 'dokumentasi',
                    label: language === 'EN' ? 'Documentation' : 'Dokumentasi',
                    pad: 'px-3 sm:px-6',
                  },
                  {
                    value: 'all',
                    label: language === 'EN' ? 'All' : 'Semua',
                    pad: 'px-3 sm:px-5',
                  },
                ] as const
              ).map((tab) => {
                const isActive = photoFilter === tab.value;
                return (
                  <motion.button
                    key={tab.value}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPhotoFilter(tab.value)}
                    className={`relative flex-1 md:flex-initial ${tab.pad} py-2.5 md:py-2 rounded-xl md:rounded-full text-[11px] sm:text-xs md:text-sm font-bold uppercase tracking-wider text-center transition-colors cursor-pointer whitespace-nowrap ${
                      isActive ? 'text-[#ffe600]' : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="photo-filter-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl md:rounded-full bg-black shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-zinc-400 font-medium hidden sm:block">
              {isVideo
                ? (language === 'EN' ? 'Click any video to play' : 'Klik video untuk memutar')
                : isWebsite
                ? (language === 'EN' ? 'Click to visit website' : 'Klik untuk mengunjungi website')
                : (language === 'EN' ? 'Hover to reveal color • Click for full preview' : 'Arahkan kursor untuk warna • Klik untuk detail')}
            </div>
          )}
        </div>

        {/* Video Player Cinema Stage (In-Page on same page, NOT a popup) */}
        <AnimatePresence>
          {isVideo && activeTheaterVideo && (
            <motion.div
              ref={theaterRef}
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-12 overflow-hidden"
            >
              <div className="bg-zinc-950 text-white rounded-3xl p-4 sm:p-7 shadow-2xl border border-zinc-800">
                {/* Top Action: Close Button (Kreanata Yellow for high visibility) */}
                <div className="flex items-center justify-end pb-3 mb-3 border-b border-zinc-800/80">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={closeTheater}
                    className="group relative isolate overflow-hidden inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-[#ffe600] text-black transition-colors duration-200 px-4 py-1.5 rounded-full shadow-md cursor-pointer"
                    aria-label={language === 'EN' ? 'Close' : 'Tutup'}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 bottom-0 -z-10 h-14 w-[140%] -translate-x-1/2 translate-y-[105%] rounded-[100%] bg-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[15%] group-hover:scale-150"
                    />
                    <KineticText className="relative z-10">
                      {language === 'EN' ? 'Close' : 'Tutup'}
                    </KineticText>
                    <X className="w-4 h-4 stroke-[2.5] relative z-10 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-90" />
                  </motion.button>
                </div>

                {/* Grand 16:9 Screen */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl">
                  <iframe
                    ref={iframeRef}
                    src={`https://www.youtube-nocookie.com/embed/${activeTheaterVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
                    title={activeTheaterVideo.title[language]}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>

                {/* Video Header Below Screen */}
                <div className="mt-5 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {activeTheaterVideo.title[language]}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      {activeTheaterVideo.client} • {activeTheaterVideo.year}
                    </p>
                  </div>

                  <MagneticFillButton
                    variant="yellow"
                    href={`https://wa.me/62895371127622?text=Halo%20Kreanata,%20saya%20tertarik%20dengan%20produksi%20video%20seperti%20${encodeURIComponent(activeTheaterVideo.title[language])}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    leftIcon={<MessageCircle className="w-4 h-4 text-black" />}
                    rightArrow="up-right"
                    wrapperClassName="self-start sm:self-center shrink-0"
                    className="px-5 py-2.5 text-xs sm:text-sm font-bold"
                  >
                    {language === 'EN' ? 'Discuss Similar Video' : 'Konsultasi Video Serupa'}
                  </MagneticFillButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Photography: Clean Editorial Masonry Layout that preserves exact natural scale (3:2, 4:5, etc.) */}
        {isPhoto ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-6">
            {displayedProjects.map((project, index) => (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className="break-inside-avoid mb-4 sm:mb-6 group relative rounded-xl overflow-hidden bg-zinc-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-zoom-in"
              >
                {/* Natural full color photo compressed for ultra-fast preview while preserving exact scale */}
                <img
                  src={getPreviewImageUrl(project.image)}
                  alt={project.title[language]}
                  loading={index < 6 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-auto block object-contain group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                />

                {/* Minimalist Hover Accent */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4 pointer-events-none">
                  <span className="w-10 h-10 rounded-full bg-[#ffe600] text-black flex items-center justify-center shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300">
                    <KineticArrow direction="up-right" className="w-5 h-5 text-black stroke-[2.5]" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Other Disciplines: Video Embed Grid / Case Study Grid */
          <div className={category.slug === 'videografi' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8' : 'grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10'}>
            {displayedProjects.map((project, index) =>
              project.youtubeId ? (
                /* Pure Minimalist Video Card: Click to Expand into Theater Mode on same page */
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setActiveTheaterVideo(project)}
                  className="flex flex-col gap-3 group cursor-pointer transition-transform duration-300 hover:-translate-y-1.5"
                >
                  {/* Frameless 16:9 Video Thumbnail Frame with Play Indicator */}
                  <div className={`relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-900 shadow-sm transition-all duration-300 group-hover:shadow-xl ${
                    activeTheaterVideo?.id === project.id ? 'ring-3 ring-black shadow-lg' : ''
                  }`}>
                    <img
                      src={project.image}
                      alt={project.title[language]}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />

                    {/* Dark gradient overlay */}
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors" />

                    {/* Centered Play Button Badge */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-md shadow-xl transition-all duration-300 transform group-hover:scale-110 ${
                        activeTheaterVideo?.id === project.id
                          ? 'bg-[#ffe600] text-black scale-105'
                          : 'bg-black/80 text-white group-hover:bg-[#ffe600] group-hover:text-black'
                      }`}>
                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                      </span>
                    </div>

                    {/* Active State / Mode Bioskop Pill */}
                    {activeTheaterVideo?.id === project.id && (
                      <div className="absolute top-3 left-3 z-10">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-black bg-[#ffe600] px-2.5 py-1 rounded-full shadow-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                          {language === 'EN' ? 'Now Playing' : 'Sedang Diputar'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title Only - Bold, Minimalist Typography */}
                  <h3 className={`text-base sm:text-lg font-bold leading-snug transition-colors ${
                    activeTheaterVideo?.id === project.id ? 'text-black' : 'text-zinc-900 group-hover:text-zinc-600'
                  }`}>
                    {project.title[language]}
                  </h3>
                </motion.div>
              ) : (
                /* Website Card: Preview + Website Name + Short Description, ZERO borders, ZERO clutter */
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col"
                >
                  <a
                    href={getSafeExternalUrl(project.projectUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-3.5 cursor-pointer transition-transform duration-300 hover:-translate-y-1.5"
                  >
                    {/* Frameless Website Preview with Clean Shadow */}
                    <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-zinc-100 shadow-sm group-hover:shadow-xl transition-all duration-500">
                      <img
                        src={project.image}
                        alt={project.title[language]}
                        loading="lazy"
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />

                      {/* Hover Overlay Button */}
                      <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-6">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-black bg-[#ffe600] px-5 py-2.5 rounded-full shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                          <span>{language === 'EN' ? 'Visit Website' : 'Kunjungi Website'}</span>
                          <KineticArrow direction="up-right" className="w-3.5 h-3.5 text-black" />
                        </span>
                      </div>
                    </div>

                    {/* Website Name & Short Description */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl sm:text-2xl font-bold text-black group-hover:text-zinc-600 transition-colors leading-snug">
                          {project.title[language]}
                        </h3>
                        <span className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center shrink-0 group-hover:bg-[#ffe600] group-hover:scale-110 transition-all duration-300">
                          <KineticArrow direction="up-right" className="w-3.5 h-3.5 text-black" />
                        </span>
                      </div>

                      <p className="mt-2 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                        {project.description[language]}
                      </p>
                    </div>
                  </a>
                </motion.div>
              )
            )}
          </div>
        )}

        {/* Cross-Navigation: Explore the Other 3 Pillars */}
        <section className="mt-28 pt-16 border-t border-zinc-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold text-black uppercase tracking-wider bg-zinc-100 px-3 py-1 rounded-full">
                {language === 'EN' ? 'Explore Other Disciplines' : 'Jelajahi Pilar Lainnya'}
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-black mt-3">
                {language === 'EN' ? 'Complete Creative Production' : 'Layanan Produksi Lainnya'}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {otherCategories.map((other) => (
              <Link
                key={other.slug}
                href={`/projects/${other.slug}`}
                onClick={closeTheater}
                className="group relative border border-zinc-200 hover:border-black rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 bg-zinc-50 hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                    <span>PILAR {other.number}</span>
                    <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center group-hover:bg-[#ffe600] group-hover:scale-110 transition-all duration-300">
                      <KineticArrow direction="up-right" className="w-3.5 h-3.5 text-black" />
                    </span>
                  </div>
                  <h4 className="text-xl font-bold text-black mt-4 group-hover:text-zinc-700 transition-colors">
                    {other.title[language]}
                  </h4>
                  <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                    {other.subtitle[language]}
                  </p>
                </div>
                <div className="mt-6 text-xs font-bold uppercase tracking-wider text-black inline-flex items-center gap-1.5 border-b border-black self-start pb-0.5">
                  {language === 'EN' ? 'View Portfolio' : 'Buka Portofolio'}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Bottom Contact / Inquiry Card */}
        <section className="mt-24 bg-black text-white rounded-3xl p-8 sm:p-14 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs font-bold tracking-widest uppercase text-[#ffe600]">
              {language === 'EN' ? 'Collaborate with Kreanata' : 'Kolaborasi Bersama Kreanata'}
            </span>
            <h3 className="text-3xl sm:text-5xl font-bold text-white mt-3 tracking-tight">
              {language === 'EN'
                ? `Have an upcoming ${category.slug} project?`
                : `Punya rencana produksi ${category.title[language]}?`}
            </h3>
            <p className="mt-4 text-zinc-300 text-sm sm:text-base leading-relaxed">
              {language === 'EN'
                ? 'Tell us your visual goals, timeline, and brief. Our team in Jakarta is ready to serve clients across Jabodetabek with bespoke production quality.'
                : 'Konsultasikan ide, jadwal, dan konsep visual Anda. Tim kami di Jakarta siap melayani kebutuhan dokumentasi dan produksi visual di seluruh wilayah Jabodetabek.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticFillButton
                variant="yellow"
                href={`https://wa.me/62895371127622?text=Halo%20Kreanata,%20saya%20tertarik%20untuk%20diskusi%20proyek%20${category.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                leftIcon={<MessageCircle className="w-4 h-4 text-black" />}
                rightArrow="up-right"
                className="px-7 py-3.5 text-sm font-bold"
              >
                {language === 'EN' ? 'Discuss on WhatsApp' : 'Konsultasi via WhatsApp'}
              </MagneticFillButton>

              <BorderSweepButton
                variant="dark"
                asLink
                href="/#contact"
                onClick={closeTheater}
                className="px-6 py-3.5 text-sm"
              >
                {language === 'EN' ? 'All Contact Options' : 'Opsi Kontak Lainnya'}
              </BorderSweepButton>
            </div>
          </div>
        </section>
      </main>

      {/* Interactive Lightbox / Modal for Expanded Photo / Project Preview */}
      <AnimatePresence>
        {selectedProject && !isVideo && (
          isPhoto ? (
            /* Pure Photo Lightbox - ZERO text, ZERO captions, pure photo view */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-md"
            >
              {/* Close Button */}
              <motion.button
                type="button"
                whileHover={{ rotate: 90, scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-[#ffe600] hover:text-black text-white backdrop-blur-md transition-colors cursor-pointer z-50"
                aria-label="Close"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </motion.button>

              {/* Prev / Next Navigation Controls */}
              {displayedProjects.length > 1 && (
                <>
                  <motion.button
                    type="button"
                    whileHover={{ x: -4, scale: 1.08 }}
                    whileTap={{ scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const currIdx = displayedProjects.findIndex((p) => p.id === selectedProject.id);
                      const prevIdx = (currIdx - 1 + displayedProjects.length) % displayedProjects.length;
                      setSelectedProject(displayedProjects[prevIdx]);
                    }}
                    className="absolute left-2 sm:left-8 top-1/2 -translate-y-1/2 p-2.5 sm:p-3.5 rounded-full bg-white/10 hover:bg-[#ffe600] hover:text-black text-white backdrop-blur-md transition-colors cursor-pointer z-50"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ x: 4, scale: 1.08 }}
                    whileTap={{ scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const currIdx = displayedProjects.findIndex((p) => p.id === selectedProject.id);
                      const nextIdx = (currIdx + 1) % displayedProjects.length;
                      setSelectedProject(displayedProjects[nextIdx]);
                    }}
                    className="absolute right-2 sm:right-8 top-1/2 -translate-y-1/2 p-2.5 sm:p-3.5 rounded-full bg-white/10 hover:bg-[#ffe600] hover:text-black text-white backdrop-blur-md transition-colors cursor-pointer z-50"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>
                </>
              )}

              {/* Photo Display Only - Absolutely No Text, Crisp Full Resolution */}
              <motion.div
                key={selectedProject.id}
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-7xl max-h-[92vh] flex items-center justify-center p-2"
              >
                <img
                  src={getFullResImageUrl(selectedProject.image)}
                  alt=""
                  className="max-h-[88vh] max-w-full w-auto h-auto object-contain rounded-xl shadow-2xl select-none"
                />
              </motion.div>
            </motion.div>
          ) : (
            /* Detailed Case Study Modal for Non-Photography categories */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-8 shadow-2xl"
              >
                {/* Close Button */}
                <motion.button
                  type="button"
                  whileHover={{ rotate: 90, scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-5 right-5 p-2 rounded-full bg-zinc-100 text-black hover:bg-[#ffe600] transition-colors cursor-pointer z-20"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </motion.button>

                {/* Full Image Preview */}
                <div className="w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-100 mb-6">
                  <img
                    src={getFullResImageUrl(selectedProject.image)}
                    alt={selectedProject.title[language]}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Header & Inquire */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-5 mb-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-black bg-[#ffe600] px-3 py-0.5 rounded-full">
                        {category.title[language]}
                      </span>
                      <span className="text-xs text-zinc-400 font-medium">
                        {selectedProject.year}
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-black">
                      {selectedProject.title[language]}
                    </h3>
                  </div>

                  <MagneticFillButton
                    variant="dark"
                    href={`https://wa.me/62895371127622?text=Halo%20Kreanata,%20saya%20tertarik%20dengan%20proyek%20${encodeURIComponent(selectedProject.title[language])}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    leftIcon={<MessageCircle className="w-4 h-4" />}
                    rightArrow="up-right"
                    wrapperClassName="self-start sm:self-center shrink-0"
                    className="px-6 py-3 text-xs sm:text-sm"
                  >
                    {language === 'EN' ? 'Inquire Similar Project' : 'Konsultasi Proyek Serupa'}
                  </MagneticFillButton>
                </div>

                {/* Description */}
                <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                  {selectedProject.description[language]}
                </p>
              </motion.div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
