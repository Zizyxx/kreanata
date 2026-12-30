'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { projectsData } from '@/lib/data';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/lib/translations';
import { KineticArrow } from '@/components/InteractiveButtons';

interface PortfolioProps {
  zMode?: boolean;
}

export default function Portfolio({ zMode = false }: PortfolioProps) {
  const { language } = useLanguage();
  const t = translations[language].portfolio;

  return (
    <section
      id={zMode ? undefined : 'projects'}
      className={`relative overflow-hidden ${
        zMode
          ? 'h-full w-full flex flex-col justify-center pt-16 pb-6 bg-transparent preserve-3d'
          : 'pt-16 pb-28 sm:pb-36 bg-white scroll-mt-24'
      }`}
    >
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className={`relative border-b border-zinc-100 ${zMode ? 'pb-4' : 'pb-6'}`}>
          <div className="relative z-0 select-none">
            {zMode ? (
              <span
                className="font-display text-6xl lg:text-7xl xl:text-8xl font-bold text-[#ffe600] leading-none block -translate-x-0.5"
                style={{ letterSpacing: '-0.05em' }}
              >
                projects
              </span>
            ) : (
              <motion.span
                variants={{
                  hidden: { opacity: 0, x: -40, scale: 0.95, transition: { duration: 0.4, ease: 'easeIn' } },
                  visible: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
                }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                className="font-display text-[14vw] sm:text-[13vw] md:text-[11vw] lg:text-[10vw] font-bold text-[#ffe600] leading-none block -translate-x-1"
                style={{ letterSpacing: '-0.05em' }}
              >
                projects
              </motion.span>
            )}

            <div className={`flex items-center gap-3 ${zMode ? 'mt-2' : 'mt-2 sm:mt-3'}`}>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-black">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                {t.badge}
              </span>
              <span className="text-xs text-zinc-400 hidden sm:inline">
                {t.subtitle}
              </span>
            </div>
          </div>
        </div>

        {/* 3-Column Horizontal Project Gallery Cards */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ${
            zMode ? 'mt-6 lg:mt-8' : 'mt-12 sm:mt-16'
          }`}
        >
          {projectsData.map((project, index) => {
            const card = (
              <Link
                href={project.link}
                className={`group flex flex-col cursor-pointer transition-transform duration-300 ${
                  zMode ? 'hover:-translate-y-2' : 'hover:-translate-y-1'
                }`}
              >
                {/* Image Frame with B&W to Color on Hover */}
                <div
                  className={`relative w-full rounded-xl overflow-hidden bg-zinc-100 shadow-sm transition-all duration-500 group-hover:shadow-xl ${
                    zMode
                      ? 'aspect-[4/3] xl:aspect-[5/4] max-h-[40vh]'
                      : 'aspect-[4/5]'
                  }`}
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover filter grayscale contrast-[1.05] group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-105 transition-all duration-700 ease-out"
                  />

                  <div className="absolute top-3 left-3 z-10">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm">
                      {project.pillar} • {project.category}
                    </span>
                  </div>

                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-black/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg">
                      {t.viewProject}
                      <KineticArrow direction="up-right" className="w-3.5 h-3.5 text-[#ffe600]" />
                    </span>
                  </div>
                </div>

                {/* Caption Below Image */}
                <div className="mt-3.5 flex items-center justify-between">
                  <div>
                    <h4 className="font-display text-base font-bold text-black group-hover:text-zinc-600 transition-colors">
                      {project.title}
                    </h4>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {project.client}
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center shrink-0 group-hover:bg-[#ffe600] group-hover:scale-110 transition-all duration-300">
                    <KineticArrow direction="up-right" className="w-3.5 h-3.5 text-black" />
                  </span>
                </div>
              </Link>
            );

            if (zMode) {
              return (
                <div key={project.id} className="flex flex-col">
                  {card}
                </div>
              );
            }

            return (
              <motion.div
                key={project.id}
                variants={{
                  hidden: { opacity: 0, y: 40, transition: { duration: 0.35, ease: 'easeIn' } },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.7,
                      delay: index * 0.12,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  },
                }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.15 }}
                className="flex flex-col"
              >
                {card}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
