import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

/* -------------------------------------------------------------------------- */
/*  1. Text Decode                                                            */
/* -------------------------------------------------------------------------- */
const DECODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const PRESERVED_CHARS = new Set([' ', '·', '/', '-', '–', '—', ',', ':', '.', '+', '&', '(', ')', '₹', '%']);

export function TextDecode({
  text,
  className = '',
  triggerOnView = true,
}: {
  text: string;
  className?: string;
  triggerOnView?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const hostRef = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(!triggerOnView);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!triggerOnView || prefersReduced) {
      setInView(true);
      return;
    }
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [triggerOnView, prefersReduced]);

  useEffect(() => {
    if (prefersReduced || !inView) {
      setDisplay(text);
      return;
    }
    let frame = 0;
    const totalFrames = 8;
    const timer = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (PRESERVED_CHARS.has(ch) || idx < revealed) return ch;
          const glyph = DECODE_CHARS[(idx * 7 + frame * 3) % DECODE_CHARS.length];
          return ch === ch.toLowerCase() && ch !== ch.toUpperCase() ? glyph.toLowerCase() : glyph;
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        setDisplay(text);
        window.clearInterval(timer);
      }
    }, 20);
    return () => window.clearInterval(timer);
  }, [text, inView, prefersReduced]);

  return (
    <span ref={hostRef} className={`qc-slashed-zero inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Dark Mode Wipe (clip-path reveal wrapper)                              */
/* -------------------------------------------------------------------------- */
export function DarkModeWipe({
  dark,
  className = '',
  children,
}: {
  dark: boolean;
  className?: string;
  children: ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      key={dark ? 'dark' : 'light'}
      initial={prefersReduced ? false : { clipPath: 'circle(8% at 96% 4%)' }}
      animate={prefersReduced ? undefined : { clipPath: 'circle(150% at 96% 4%)' }}
      transition={{ duration: 0.42, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Number Odometer                                                        */
/* -------------------------------------------------------------------------- */
export function NumberOdometer({
  value,
  prefix = '',
  suffix = '',
  className = '',
}: {
  value: number | string;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const numeric = typeof value === 'number' ? value : Number(String(value).replace(/,/g, ''));
  const isNumeric = Number.isFinite(numeric);
  const [displayNum, setDisplayNum] = useState(isNumeric ? numeric : 0);

  useEffect(() => {
    if (!isNumeric || prefersReduced) {
      if (isNumeric) setDisplayNum(numeric);
      return;
    }
    let raf = 0;
    const durationMs = 520;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(numeric * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [isNumeric, numeric, prefersReduced]);

  const text = isNumeric ? displayNum.toLocaleString('en-IN') : String(value);

  return (
    <span className={`inline-flex items-baseline tabular-nums qc-slashed-zero ${className}`}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Drag Lift Card                                                         */
/* -------------------------------------------------------------------------- */
export function DragLift({ children, className = '' }: { children: ReactNode; className?: string }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      drag={!prefersReduced}
      dragSnapToOrigin
      dragElastic={0.18}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      whileDrag={
        prefersReduced
          ? undefined
          : {
              scale: 1.03,
              rotate: -1.2,
              boxShadow: '0 22px 44px -16px rgba(7, 43, 28, 0.28), 0 8px 18px -8px rgba(170, 91, 40, 0.26)',
              zIndex: 20,
            }
      }
      transition={{ duration: 0.2, ease: EASE_SMOOTH }}
      className={`w-full min-w-0 cursor-grab active:cursor-grabbing ${className}`}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Avatar Fan-Out (isolated group fade)                                   */
/* -------------------------------------------------------------------------- */
export interface FanAvatarItem {
  initials: string;
  label: string;
  tone?: string;
}

export function AvatarFanOut({ items }: { items: FanAvatarItem[] }) {
  const [expanded, setExpanded] = useState(false);
  const prefersReduced = useReducedMotion();

  return (
    <div
      className="qc-group-fade inline-flex items-center"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      tabIndex={0}
      role="group"
      aria-label="QuickCover cross-functional teams"
    >
      {items.map((item, idx) => (
        <motion.span
          key={item.label}
          title={item.label}
          animate={
            prefersReduced
              ? undefined
              : {
                  marginLeft: idx === 0 ? 0 : expanded ? 6 : -10,
                  rotate: expanded ? (idx - (items.length - 1) / 2) * 3 : 0,
                  y: expanded ? -2 : 0,
                }
          }
          transition={{ duration: 0.22, ease: EASE_SMOOTH }}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-white font-display text-xs font-extrabold shadow-xs ${
            item.tone || 'bg-navy text-primary'
          }`}
          style={{ zIndex: items.length - idx }}
        >
          {item.initials}
        </motion.span>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. Swipe Action Row (drag-to-reveal + keyboard button fallback)           */
/* -------------------------------------------------------------------------- */
export function SwipeActionRow({
  children,
  onAction,
  actionLabel = 'Remove',
}: {
  children: ReactNode;
  onAction: () => void;
  actionLabel?: string;
}) {
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const actionOpacity = useTransform(x, [-96, -24, 0], [1, 0.5, 0]);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-danger/10">
      <motion.div
        style={{ opacity: actionOpacity }}
        className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-xs font-bold text-danger-text"
        aria-hidden="true"
      >
        <Trash2 className="mr-1 h-4 w-4" />
        {actionLabel}
      </motion.div>
      <motion.div
        style={{ x }}
        drag={prefersReduced ? false : 'x'}
        dragConstraints={{ left: -96, right: 0 }}
        dragElastic={0.1}
        onDragEnd={(_e, info) => {
          if (info.offset.x < -72) onAction();
        }}
        className="relative bg-surface"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. Checkmark Draw (SVG pathLength)                                        */
/* -------------------------------------------------------------------------- */
export function CheckmarkDraw({ size = 44, className = '' }: { size?: number; className?: string }) {
  const prefersReduced = useReducedMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <motion.circle
        cx="24"
        cy="24"
        r="21"
        stroke="currentColor"
        strokeWidth="3.2"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0.3 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.38, ease: EASE_SMOOTH }}
      />
      <motion.path
        d="M15 24.5L21.5 31L33.5 18"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.32, delay: 0.18, ease: EASE_SMOOTH }}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. Carousel Depth                                                         */
/* -------------------------------------------------------------------------- */
export function CarouselDepth<T extends { id: string }>({
  items,
  renderItem,
  ariaLabel = 'Depth carousel',
}: {
  items: T[];
  renderItem: (item: T, isActive: boolean) => ReactNode;
  ariaLabel?: string;
}) {
  const [index, setIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const count = items.length;
  const goPrev = () => setIndex((i) => (i - 1 + count) % count);
  const goNext = () => setIndex((i) => (i + 1) % count);

  return (
    <div
      className="space-y-4"
      role="region"
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goPrev();
        if (e.key === 'ArrowRight') goNext();
      }}
    >
      <div className="relative h-[220px] sm:h-[200px] w-full overflow-hidden">
        {items.map((item, idx) => {
          let offset = idx - index;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;
          const abs = Math.abs(offset);
          const isActive = offset === 0;
          const hidden = abs > 1;
          return (
            <motion.div
              key={item.id}
              aria-hidden={!isActive}
              animate={
                prefersReduced
                  ? { opacity: isActive ? 1 : 0, scale: 1, x: '0%' }
                  : {
                      opacity: hidden ? 0 : isActive ? 1 : 0.48,
                      scale: isActive ? 1 : 0.88,
                      x: `${offset * 52}%`,
                      zIndex: isActive ? 20 : 10 - abs,
                    }
              }
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className={`absolute inset-x-0 mx-auto w-[92%] max-w-3xl ${hidden ? 'pointer-events-none' : ''}`}
            >
              {renderItem(item, isActive)}
            </motion.div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous card"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-heading transition-colors hover:border-primary hover:bg-primary-soft"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1.5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show slide ${idx + 1}`}
              aria-current={idx === index ? 'true' : undefined}
              onClick={() => setIndex(idx)}
              className={`h-2 cursor-pointer rounded-full transition-[width,background-color] duration-150 ${
                idx === index ? 'w-6 bg-primary' : 'w-2 bg-border hover:bg-primary/70'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next card"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-heading transition-colors hover:border-primary hover:bg-primary-soft"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  9. Delete Collapse                                                        */
/* -------------------------------------------------------------------------- */
export function DeleteCollapseList<T extends { id: string }>({
  items,
  renderItem,
  className = 'space-y-3',
}: {
  items: T[];
  renderItem: (item: T) => ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <div className={className}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={prefersReduced ? false : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, height: 0, marginTop: 0, marginBottom: 0, overflow: 'hidden' }
            }
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
          >
            {renderItem(item)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
