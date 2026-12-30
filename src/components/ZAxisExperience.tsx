'use client';

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  AnimatePresence,
  type MotionValue,
} from 'framer-motion';
import { ChevronsDown } from 'lucide-react';
import GridLines from '@/components/GridLines';
import SideAccents from '@/components/SideAccents';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Services from '@/components/Services';
import Portfolio from '@/components/Portfolio';
import Footer from '@/components/Footer';
import ZAxisBackdrop from '@/components/ZAxisBackdrop';
import {
  KineticText,
  RocketScrollTopButton,
} from '@/components/InteractiveButtons';
import {
  Z_SECTION_IDS,
  emitActiveSection,
  type ZSectionId,
} from '@/lib/zAxisNavigation';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/lib/translations';

const PLANE_COUNT = Z_SECTION_IDS.length; // 5

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia('(min-width: 768px)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getIsDesktop() {
  return window.matchMedia('(min-width: 768px)').matches;
}

function getServerIsDesktop() {
  return true;
}

function DepthReadout({ progress }: { progress: MotionValue<number> }) {
  const [depth, setDepth] = useState(0);

  useMotionValueEvent(progress, 'change', (v) => {
    const clamped = Math.min(1, Math.max(0, v));
    setDepth(Math.round(clamped * 4000));
  });

  return (
    <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500 bg-white/85 backdrop-blur-md border border-zinc-200/80 px-2.5 py-1 rounded-full tabular-nums">
      Z · {String(depth).padStart(4, '0')}
    </span>
  );
}

interface ZPlaneProps {
  index: number;
  activeIndex: number;
  progress: MotionValue<number>;
  children: ReactNode;
}

function ZPlane({ index, activeIndex, progress, children }: ZPlaneProps) {
  const center = index * 0.25;

  const inputRange =
    index === 0
      ? [0, 0.055, 0.22, 0.28]
      : index === PLANE_COUNT - 1
      ? [0.75, 0.94, 1]
      : [center - 0.25, center - 0.05, center + 0.05, center + 0.22, center + 0.28];

  const zRange =
    index === 0
      ? [0, 0, 520, 720]
      : index === PLANE_COUNT - 1
      ? [-1150, 0, 0]
      : [-1150, 0, 0, 520, 720];

  const scaleRange =
    index === 0
      ? [1, 1, 1.12, 1.2]
      : index === PLANE_COUNT - 1
      ? [0.84, 1, 1]
      : [0.84, 1, 1, 1.12, 1.2];

  const opacityRange =
    index === 0
      ? [1, 1, 0, 0]
      : index === PLANE_COUNT - 1
      ? [0, 1, 1]
      : [0, 1, 1, 0, 0];

  const z = useTransform(progress, inputRange, zRange);
  const scale = useTransform(progress, inputRange, scaleRange);
  const opacity = useTransform(progress, inputRange, opacityRange);

  const isActive = activeIndex === index;
  const isNear = Math.abs(activeIndex - index) <= 1;

  return (
    <motion.div
      data-z-section={Z_SECTION_IDS[index]}
      style={{
        z,
        scale,
        opacity,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
        visibility: isNear ? 'visible' : 'hidden',
      }}
      className={`absolute inset-0 w-full h-full ${
        isActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
      }`}
    >
      {children}
    </motion.div>
  );
}

function DesktopZAxisCorridor() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const { language } = useLanguage();
  const navLinks = translations[language].nav.links;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
    mass: 0.35,
  });

  // Subtle mouse-parallax camera tilt (±2deg)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const cameraRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [2, -2]), {
    stiffness: 80,
    damping: 22,
  });
  const cameraRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-2, 2]), {
    stiffness: 80,
    damping: 22,
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const xPct = e.clientX / window.innerWidth - 0.5;
      const yPct = e.clientY / window.innerHeight - 0.5;
      mouseX.set(xPct);
      mouseY.set(yPct);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const idx = Math.min(PLANE_COUNT - 1, Math.max(0, Math.round(v * (PLANE_COUNT - 1))));
    if (idx !== activeIndexRef.current) {
      activeIndexRef.current = idx;
      setActiveIndex(idx);
      emitActiveSection(idx);
    }
  });

  const scrollToPlane = useCallback((index: number, instant = false) => {
    const clamped = Math.min(PLANE_COUNT - 1, Math.max(0, index));
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight);
    const targetY = (clamped / (PLANE_COUNT - 1)) * maxScroll;
    window.scrollTo({ top: targetY, behavior: instant ? 'auto' : 'smooth' });
  }, []);

  // Listen to unified navigation events from Navbar / About CTA
  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      const targetId = detail?.id as ZSectionId | undefined;
      if (!targetId) return;
      const idx = Z_SECTION_IDS.indexOf(targetId);
      if (idx !== -1) {
        scrollToPlane(idx, false);
      }
    };

    window.addEventListener('zaxis:navigate', handleNavigate);
    return () => window.removeEventListener('zaxis:navigate', handleNavigate);
  }, [scrollToPlane]);

  // Deep-link hash routing when landing on /#projects or /#contact or hash changes
  useEffect(() => {
    emitActiveSection(activeIndexRef.current);

    const syncHash = (instant: boolean) => {
      const hash = window.location.hash.replace(/^#/, '') as ZSectionId;
      if (!hash) return;
      const idx = Z_SECTION_IDS.indexOf(hash);
      if (idx !== -1) {
        scrollToPlane(idx, instant);
        activeIndexRef.current = idx;
        setActiveIndex(idx);
        emitActiveSection(idx);
      }
    };

    const raf = requestAnimationFrame(() => syncHash(true));
    const onHashChange = () => syncHash(false);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [scrollToPlane]);

  return (
    <div
      className="relative w-full bg-white text-zinc-950 selection:bg-[#ffe600] selection:text-black"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Continuous 3D Perspective Corridor Backdrop */}
      <ZAxisBackdrop progress={smoothProgress} />

      {/* Sticky Navbar */}
      <Navbar />

      {/* Right-Side Z-Axis Depth HUD */}
      <aside
        aria-label="Z-Axis section navigation"
        className="fixed right-5 lg:right-7 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-end gap-3"
      >
        <DepthReadout progress={smoothProgress} />

        <div className="flex flex-col items-end gap-2 mt-1">
          {Z_SECTION_IDS.map((id, idx) => {
            const isActive = activeIndex === idx;
            const label = navLinks[idx]?.label ?? id;
            return (
              <motion.button
                key={id}
                type="button"
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                onClick={() => scrollToPlane(idx)}
                aria-label={label}
                aria-current={isActive ? 'true' : undefined}
                className="group flex items-center gap-2.5 cursor-pointer py-0.5"
              >
                <span
                  className={`font-mono text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-full transition-all duration-200 ${
                    isActive
                      ? 'opacity-100 text-black bg-white/90 border border-zinc-200 shadow-xs'
                      : 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-zinc-500 bg-white/80'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')} · {label}
                </span>
                <span className="relative flex items-center justify-center">
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -m-1 rounded-full bg-[#ffe600]/45 animate-ping"
                    />
                  )}
                  <span
                    className={`relative rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-3.5 h-3.5 bg-[#ffe600] ring-2 ring-black'
                        : 'w-2 h-2 bg-zinc-300 group-hover:bg-black group-hover:scale-125'
                    }`}
                  />
                </span>
              </motion.button>
            );
          })}
        </div>
      </aside>

      {/* Scroll Cue on Initial Plane (Stage 0) */}
      <AnimatePresence>
        {activeIndex === 0 && (
          <motion.button
            type="button"
            onClick={() => scrollToPlane(1)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.3 }}
            className="group fixed bottom-4 left-1/2 -translate-x-1/2 z-40 hidden md:inline-flex items-center gap-1.5 isolate overflow-hidden px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-zinc-200 text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-600 hover:text-black hover:border-black transition-colors cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 translate-y-full bg-[#ffe600] transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
            />
            <KineticText>
              {language === 'EN' ? 'Scroll to dive in' : 'Scroll untuk masuk'}
            </KineticText>
            <ChevronsDown className="w-3.5 h-3.5 animate-bounce text-black relative z-10" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Back to Z · 0000 Button */}
      <AnimatePresence>
        {activeIndex > 0 && (
          <RocketScrollTopButton
            onClick={() => scrollToPlane(0)}
            ariaLabel="Back to top (Z · 0000)"
            title="Z · 0000"
          />
        )}
      </AnimatePresence>

      {/* Outer Scroll Track driving the Z-axis corridor */}
      <div ref={trackRef} className="relative w-full h-[560vh] z-10">
        <div className="sticky top-0 h-screen w-full overflow-hidden perspective-stage">
          <motion.div
            style={{
              rotateX: cameraRotateX,
              rotateY: cameraRotateY,
              transformStyle: 'preserve-3d',
            }}
            className="relative w-full h-full"
          >
            <ZPlane index={0} activeIndex={activeIndex} progress={smoothProgress}>
              <Hero zMode />
            </ZPlane>

            <ZPlane index={1} activeIndex={activeIndex} progress={smoothProgress}>
              <About zMode />
            </ZPlane>

            <ZPlane index={2} activeIndex={activeIndex} progress={smoothProgress}>
              <Services zMode />
            </ZPlane>

            <ZPlane index={3} activeIndex={activeIndex} progress={smoothProgress}>
              <Portfolio zMode />
            </ZPlane>

            <ZPlane index={4} activeIndex={activeIndex} progress={smoothProgress}>
              <Footer zMode />
            </ZPlane>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function MobileZSection({
  id,
  skipEntrance = false,
  children,
}: {
  id: string;
  skipEntrance?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.35', 'end 0.15', 'end start'],
  });

  const scale = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 1],
    skipEntrance ? [1, 1, 1, 0.94] : [0.9, 1, 1, 0.94]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.72, 1],
    skipEntrance ? [1, 1, 1, 0.45] : [0.25, 1, 1, 0.45]
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 1],
    skipEntrance ? [0, 0, 0, -24] : [36, 0, 0, -24]
  );

  return (
    <div ref={ref} style={{ perspective: 1000 }} data-section-id={id}>
      <motion.div style={{ scale, opacity, y, willChange: 'transform, opacity' }}>
        {children}
      </motion.div>
    </div>
  );
}

function MobileZDepthFlow() {
  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      const targetId = detail?.id;
      if (!targetId) return;

      if (targetId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.getElementById(targetId);
      if (!target) return;

      const navOffset = 76;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navOffset;

      setTimeout(() => {
        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth',
        });
      }, 60);
    };

    window.addEventListener('zaxis:navigate', handleNavigate);
    return () => window.removeEventListener('zaxis:navigate', handleNavigate);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const midpoint = window.scrollY + window.innerHeight * 0.4;
      let activeIdx = 0;
      Z_SECTION_IDS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= midpoint) {
          activeIdx = idx;
        }
      });
      emitActiveSection(activeIdx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="relative min-h-screen bg-white text-zinc-950 selection:bg-[#ffe600] selection:text-black">
      <GridLines />
      <SideAccents />
      <Navbar />

      <main className="relative z-10">
        <MobileZSection id="home" skipEntrance>
          <Hero />
        </MobileZSection>

        <MobileZSection id="about">
          <About />
        </MobileZSection>

        <MobileZSection id="expertise">
          <Services />
        </MobileZSection>

        <MobileZSection id="projects">
          <Portfolio />
        </MobileZSection>
      </main>

      <MobileZSection id="contact">
        <Footer />
      </MobileZSection>
    </div>
  );
}

export default function ZAxisExperience() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getIsDesktop,
    getServerIsDesktop
  );

  return isDesktop ? <DesktopZAxisCorridor /> : <MobileZDepthFlow />;
}
