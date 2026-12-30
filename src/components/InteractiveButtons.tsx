'use client';

import { useRef, type ReactNode, type MouseEvent } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ArrowLeft, ArrowUp } from 'lucide-react';
import type { Language } from '@/context/LanguageContext';

function useMagnetic(strength = 0.22) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.35 });

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(dx);
    rawY.set(dy);
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return { ref, x, y, onMouseMove, onMouseLeave };
}

export function KineticText({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`relative inline-flex overflow-hidden leading-tight ${className}`}>
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[115%]">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 inline-block translate-y-[115%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

type ArrowDirection = 'up-right' | 'right' | 'left' | 'up';

export function KineticArrow({
  direction = 'up-right',
  className = 'w-4 h-4',
}: {
  direction?: ArrowDirection;
  className?: string;
}) {
  const Icon =
    direction === 'right'
      ? ArrowRight
      : direction === 'left'
      ? ArrowLeft
      : direction === 'up'
      ? ArrowUp
      : ArrowUpRight;

  const exitClass =
    direction === 'right'
      ? 'group-hover:translate-x-[130%]'
      : direction === 'left'
      ? 'group-hover:-translate-x-[130%]'
      : direction === 'up'
      ? 'group-hover:-translate-y-[130%]'
      : 'group-hover:translate-x-[120%] group-hover:-translate-y-[120%]';

  const enterInitialClass =
    direction === 'right'
      ? '-translate-x-[130%] group-hover:translate-x-0'
      : direction === 'left'
      ? 'translate-x-[130%] group-hover:translate-x-0'
      : direction === 'up'
      ? 'translate-y-[130%] group-hover:translate-y-0'
      : '-translate-x-[120%] translate-y-[120%] group-hover:translate-x-0 group-hover:translate-y-0';

  return (
    <span className="relative inline-flex items-center justify-center overflow-hidden shrink-0">
      <Icon
        className={`${className} transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${exitClass}`}
      />
      <Icon
        aria-hidden="true"
        className={`${className} absolute inset-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${enterInitialClass}`}
      />
    </span>
  );
}

interface MagneticFillButtonProps {
  children: ReactNode;
  variant?: 'dark' | 'yellow';
  href?: string;
  asLink?: boolean;
  target?: string;
  rel?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  title?: string;
  ariaLabel?: string;
  className?: string;
  wrapperClassName?: string;
  labelClassName?: string;
  leftIcon?: ReactNode;
  rightArrow?: ArrowDirection;
  fullWidth?: boolean;
}

export function MagneticFillButton({
  children,
  variant = 'dark',
  href,
  asLink = false,
  target,
  rel,
  onClick,
  title,
  ariaLabel,
  className = '',
  wrapperClassName = '',
  labelClassName = '',
  leftIcon,
  rightArrow,
  fullWidth = false,
}: MagneticFillButtonProps) {
  const { ref, x, y, onMouseMove, onMouseLeave } = useMagnetic(0.2);

  const baseColors =
    variant === 'dark'
      ? 'bg-black text-white hover:text-black shadow-sm hover:shadow-md'
      : 'bg-[#ffe600] text-black hover:text-black shadow-md hover:shadow-lg';

  const fillColor = variant === 'dark' ? 'bg-[#ffe600]' : 'bg-white';

  const sharedClasses = `group relative isolate overflow-hidden inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-colors duration-300 cursor-pointer ${
    fullWidth ? 'w-full' : ''
  } ${baseColors} ${className}`;

  const innerContent = (
    <>
      {/* Liquid expanding circular fill wave */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 bottom-0 -z-10 h-16 w-[140%] -translate-x-1/2 translate-y-[105%] rounded-[100%] ${fillColor} transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[15%] group-hover:scale-150`}
      />

      {leftIcon && (
        <span className="relative z-10 inline-flex items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-12 group-hover:scale-110">
          {leftIcon}
        </span>
      )}

      <span className={`relative z-10 items-center ${labelClassName || 'inline-flex'}`}>
        <KineticText>{children}</KineticText>
      </span>

      {rightArrow && (
        <span className="relative z-10 inline-flex items-center">
          <KineticArrow direction={rightArrow} className="w-3.5 h-3.5" />
        </span>
      )}
    </>
  );

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      className={`${fullWidth ? 'w-full' : 'inline-flex'} ${wrapperClassName}`}
    >
      {href && asLink ? (
        <Link
          href={href}
          onClick={onClick}
          title={title}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </Link>
      ) : href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          onClick={onClick}
          title={title}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          title={title}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}

interface BorderSweepButtonProps {
  children: ReactNode;
  variant?: 'light' | 'dark';
  href?: string;
  asLink?: boolean;
  target?: string;
  rel?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  title?: string;
  ariaLabel?: string;
  className?: string;
  labelClassName?: string;
  leftIcon?: ReactNode;
  leftArrow?: ArrowDirection;
  rightArrow?: ArrowDirection;
}

export function BorderSweepButton({
  children,
  variant = 'light',
  href,
  asLink = false,
  target,
  rel,
  onClick,
  title,
  ariaLabel,
  className = '',
  labelClassName = '',
  leftIcon,
  leftArrow,
  rightArrow,
}: BorderSweepButtonProps) {
  const { ref, x, y, onMouseMove, onMouseLeave } = useMagnetic(0.16);

  const colorClasses =
    variant === 'light'
      ? 'border border-zinc-300 hover:border-black text-black hover:text-white'
      : 'border border-zinc-700 hover:border-white text-white hover:text-black';

  const curtainColor = variant === 'light' ? 'bg-black' : 'bg-white';

  const sharedClasses = `group relative isolate overflow-hidden inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-300 cursor-pointer ${colorClasses} ${className}`;

  const innerContent = (
    <>
      {/* Left-to-right horizontal curtain sweep */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 -translate-x-full ${curtainColor} transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0`}
      />

      {leftArrow && (
        <span className="relative z-10 inline-flex items-center">
          <KineticArrow direction={leftArrow} className="w-3.5 h-3.5" />
        </span>
      )}

      {leftIcon && (
        <span className="relative z-10 inline-flex items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-12 group-hover:scale-110">
          {leftIcon}
        </span>
      )}

      <span className={`relative z-10 items-center ${labelClassName || 'inline-flex'}`}>
        <KineticText>{children}</KineticText>
      </span>

      {rightArrow && (
        <span className="relative z-10 inline-flex items-center">
          <KineticArrow direction={rightArrow} className="w-3.5 h-3.5" />
        </span>
      )}
    </>
  );

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      className="inline-flex"
    >
      {href && asLink ? (
        <Link
          href={href}
          onClick={onClick}
          title={title}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </Link>
      ) : href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          onClick={onClick}
          title={title}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          title={title}
          aria-label={ariaLabel}
          className={sharedClasses}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}

interface SegmentedLanguageToggleProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  layoutId: string;
  size?: 'xs' | 'sm' | 'md';
  fullLabels?: boolean;
}

export function SegmentedLanguageToggle({
  language,
  setLanguage,
  layoutId,
  size = 'sm',
  fullLabels = false,
}: SegmentedLanguageToggleProps) {
  const containerClass =
    size === 'xs'
      ? 'p-0.5 text-[10px]'
      : size === 'md'
      ? 'p-0.5 text-xs'
      : 'p-0.5 text-[11px]';

  const btnPadding =
    size === 'xs'
      ? 'px-2 py-0.5'
      : size === 'md'
      ? 'px-3 py-1'
      : 'px-2.5 py-1';

  const options: { value: Language; label: string; aria: string }[] = [
    {
      value: 'EN',
      label: fullLabels ? 'English' : 'EN',
      aria: 'Switch language to English',
    },
    {
      value: 'ID',
      label: fullLabels ? 'Indonesia' : 'ID',
      aria: 'Ganti bahasa ke Indonesia',
    },
  ];

  return (
    <div
      className={`inline-flex items-center rounded-full bg-zinc-100 border border-zinc-200/80 font-bold ${containerClass}`}
    >
      {options.map((opt) => {
        const isActive = language === opt.value;
        return (
          <motion.button
            key={opt.value}
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setLanguage(opt.value)}
            aria-label={opt.aria}
            className={`relative rounded-full transition-colors duration-200 cursor-pointer ${btnPadding} ${
              isActive ? 'text-[#ffe600]' : 'text-zinc-500 hover:text-black'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-full bg-black shadow-sm"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function RocketScrollTopButton({
  onClick,
  title,
  ariaLabel = 'Scroll to top',
}: {
  onClick: () => void;
  title?: string;
  ariaLabel?: string;
}) {
  const { ref, x, y, onMouseMove, onMouseLeave } = useMagnetic(0.28);

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      initial={{ opacity: 0, scale: 0.65, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.65, y: 14 }}
      whileTap={{ scale: 0.88 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="fixed right-6 bottom-6 z-40"
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        title={title}
        className="group relative isolate overflow-hidden w-11 h-11 rounded-full bg-black text-white hover:text-black transition-colors duration-300 shadow-xl flex items-center justify-center cursor-pointer border border-zinc-200"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 translate-y-full rounded-full bg-[#ffe600] transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
        />
        <KineticArrow direction="up" className="w-4 h-4 relative z-10" />
      </button>
    </motion.div>
  );
}
