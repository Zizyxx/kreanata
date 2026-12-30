'use client';

import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { translations } from '@/lib/translations';

interface ServicesProps {
  zMode?: boolean;
}

export default function Services({ zMode = false }: ServicesProps) {
  const { language } = useLanguage();
  const services = translations[language].services;

  const renderCard = (service: (typeof services)[number], index: number) => {
    const body = (
      <div className="group flex flex-col items-start transition-transform duration-300 hover:-translate-y-1">
        <span
          className={`font-display font-light text-zinc-300 tracking-tight select-none transition-colors duration-300 group-hover:text-black ${
            zMode ? 'text-4xl lg:text-5xl' : 'text-6xl sm:text-7xl'
          }`}
          style={{
            WebkitTextStroke: '1px #d4d4d8',
            color: 'transparent',
          }}
        >
          {service.number}
        </span>

        <h3
          className={`font-display font-semibold sm:font-bold text-black tracking-tight group-hover:text-zinc-700 transition-colors ${
            zMode ? 'mt-2.5 lg:mt-3 text-lg lg:text-xl' : 'mt-4 text-xl sm:text-2xl'
          }`}
        >
          {service.title}
        </h3>

        <p
          className={`text-zinc-500 leading-relaxed max-w-sm ${
            zMode ? 'mt-1.5 lg:mt-2 text-xs lg:text-sm' : 'mt-3 text-sm'
          }`}
        >
          {service.description}
        </p>
      </div>
    );

    if (zMode) {
      return <div key={service.id}>{body}</div>;
    }

    return (
      <motion.div
        key={service.id}
        variants={{
          hidden: { opacity: 0, y: 36, transition: { duration: 0.35, ease: 'easeIn' } },
          visible: {
            opacity: 1,
            y: 0,
            transition: {
              duration: 0.7,
              delay: index * 0.1,
              ease: [0.16, 1, 0.3, 1],
            },
          },
        }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
      >
        {body}
      </motion.div>
    );
  };

  return (
    <section
      id={zMode ? undefined : 'expertise'}
      className={`relative overflow-hidden ${
        zMode
          ? 'h-full w-full flex flex-col justify-center pt-16 pb-6 bg-transparent preserve-3d'
          : 'pt-20 pb-16 bg-white scroll-mt-24'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10 w-full">
        {/* Row 1: 3 Numbered Columns (01, 02, 03) */}
        <div
          className={`grid grid-cols-1 md:grid-cols-3 ${
            zMode ? 'gap-x-8 lg:gap-x-12 gap-y-5 lg:gap-y-7' : 'gap-10 lg:gap-14'
          }`}
        >
          {services.slice(0, 3).map((service, index) => renderCard(service, index))}
        </div>

        {/* Architectural Horizontal Divider */}
        <div
          className={`w-full h-[1px] bg-zinc-200/80 origin-left ${
            zMode ? 'my-6 lg:my-8' : 'my-12 sm:my-16'
          }`}
        />

        {/* Row 2: Next 3 services (04, 05, 06) */}
        <div
          className={`grid grid-cols-1 md:grid-cols-3 ${
            zMode ? 'gap-x-8 lg:gap-x-12 gap-y-5 lg:gap-y-7' : 'gap-10 lg:gap-14'
          }`}
        >
          {services.slice(3, 6).map((service, index) => renderCard(service, index))}
        </div>
      </div>
    </section>
  );
}
