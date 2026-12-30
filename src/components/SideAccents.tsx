'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { RocketScrollTopButton } from '@/components/InteractiveButtons';

export default function SideAccents() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {showScrollTop && (
        <RocketScrollTopButton onClick={scrollToTop} ariaLabel="Scroll to top" />
      )}
    </AnimatePresence>
  );
}
