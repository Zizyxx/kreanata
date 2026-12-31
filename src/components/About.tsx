'use client';

import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/lib/translations';
import { navigateToSection } from '@/lib/zAxisNavigation';
import { KineticArrow, KineticText } from '@/components/InteractiveButtons';

function Interactive3DLogo({ zMode = false }: { zMode?: boolean }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 18, stiffness: 200, mass: 0.5 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [22, -22]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-22, 22]), springConfig);
  const scale = useSpring(isHovered ? 1.08 : 1, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full flex items-center justify-center p-4 sm:p-6 cursor-pointer select-none ${
        zMode
          ? 'max-w-[280px] lg:max-w-[380px] xl:max-w-[440px]'
          : 'max-w-[340px] sm:max-w-[460px] lg:max-w-[500px]'
      }`}
      style={{ perspective: 1200 }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: 'preserve-3d',
        }}
        whileTap={{ scale: 0.95 }}
        className="relative flex items-center justify-center w-full"
      >
        <motion.img
          src="https://res.cloudinary.com/xidvgvul/image/upload/w_1000,c_limit,f_auto,q_auto/v1798691609/Kreanata_IconPlus_Yellow_Transparent.webp"
          alt="Kreanata Logo"
          style={{
            transform: 'translateZ(40px)',
          }}
          className="w-full h-auto object-contain pointer-events-none"
          draggable={false}
        />
      </motion.div>
    </div>
  );
}

interface AboutProps {
  zMode?: boolean;
}

export default function About({ zMode = false }: AboutProps) {
  const { language } = useLanguage();
  const t = translations[language].about;

  const content = (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* Left Column: Kreanata Brand Logo with Interactive 3D Tilt Hover Effect */}
        <div className="lg:col-span-6 flex items-center justify-center py-2 sm:py-6">
          <Interactive3DLogo zMode={zMode} />
        </div>

        {/* Right Column: Narrative Content */}
        <div className="lg:col-span-6 relative flex flex-col justify-center">
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold sm:font-bold text-black tracking-tight leading-[1.08]">
            {t.headline1}
            <br />
            {t.headline2}
          </h2>

          <p className="mt-6 lg:mt-8 text-zinc-600 text-sm sm:text-base leading-relaxed max-w-xl">
            {t.p1}
            <strong className="text-black underline underline-offset-4 decoration-2 decoration-black">
              {t.highlight}
            </strong>
            {t.p2}
          </p>

          <div className="mt-8 lg:mt-10 flex items-center">
            <motion.a
              href="#expertise"
              whileTap={{ scale: 0.96 }}
              onClick={(e) => {
                e.preventDefault();
                navigateToSection('#expertise');
              }}
              className="group inline-flex items-center gap-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-black transition-all cursor-pointer"
            >
              <span className="relative w-9 h-9 rounded-full bg-[#ffe600] flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                {/* Subtle expanding orbit ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border border-[#ffe600] opacity-0 scale-100 transition-all duration-500 ease-out group-hover:scale-[1.45] group-hover:opacity-70"
                />
                <KineticArrow direction="up-right" className="w-4 h-4 text-black" />
              </span>
              <span className="relative pb-1">
                <KineticText>{t.button}</KineticText>
                <span
                  aria-hidden="true"
                  className="absolute left-0 bottom-0 h-[1.5px] w-full bg-black transition-colors duration-300 group-hover:bg-zinc-200"
                />
                <span
                  aria-hidden="true"
                  className="absolute left-0 bottom-0 h-[2px] w-full bg-[#ffe600] origin-left scale-x-0 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                />
              </span>
            </motion.a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id={zMode ? undefined : 'about'}
      className={`relative overflow-hidden ${
        zMode
          ? 'h-full w-full flex items-center justify-center pt-16 pb-6 bg-transparent preserve-3d'
          : 'py-28 sm:py-36 bg-white scroll-mt-24'
      }`}
    >
      {zMode ? (
        content
      ) : (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 28, transition: { duration: 0.35, ease: 'easeIn' } },
            visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
        >
          {content}
        </motion.div>
      )}

      {/* Giant Typography "about" cutting in from bottom-right */}
      <div
        className="absolute right-0 bottom-0 pointer-events-none select-none z-0 translate-y-4 sm:translate-y-6 translate-x-2 sm:translate-x-4"
        style={{ transform: zMode ? 'translateZ(-110px)' : undefined }}
      >
        <span
          className="font-display text-[12vw] lg:text-[13vw] font-bold text-[#ffe600]/95 leading-none block"
          style={{ letterSpacing: '-0.05em' }}
        >
          about
        </span>
      </div>
    </section>
  );
}
