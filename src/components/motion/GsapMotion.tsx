import { MouseEvent, ReactNode, RefObject, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Ultra-thin 2px single-accent (#da6119) scroll-linked progress hairline
 * fixed at the very top of the viewport using GSAP ScrollTrigger scrub.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const el = barRef.current;
    if (!el || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            start: 0,
            end: () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
            scrub: 0.2,
          },
        },
      );
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('hashchange', refresh);
    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => ScrollTrigger.refresh()) : null;
    if (resizeObs && document.body) resizeObs.observe(document.body);

    return () => {
      window.removeEventListener('hashchange', refresh);
      resizeObs?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent">
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-primary shadow-[0_0_12px_rgba(218,97,25,0.72)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/**
 * Tactile cursor-magnetic micro-interaction wrapper powered by gsap.quickTo.
 * Keeps keyboard focus and click targets completely native and crisp.
 */
export function MagneticWrap({
  children,
  strength = 0.22,
  className = '',
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = ref.current;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!el || reduced) return;
    xTo.current = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
  }, []);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !xTo.current || !yTo.current) return;
    const rect = el.getBoundingClientRect();
    xTo.current((e.clientX - (rect.left + rect.width / 2)) * strength);
    yTo.current((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const onLeave = () => {
    xTo.current?.(0);
    yTo.current?.(0);
  };

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={`inline-block ${className}`}>
      {children}
    </div>
  );
}

/**
 * Monochrome card wrapper with single-accent (#da6119) cursor spotlight micro-interaction.
 */
export function SpotlightCard({
  children,
  dark = false,
  className = '',
}: {
  children: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={onMove}
      className={`qc-spotlight relative overflow-hidden ${dark ? 'qc-spotlight-dark' : 'qc-spotlight-light'} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Master GSAP + ScrollTrigger choreography hook for the HomePage.
 * Cleanly scoped inside gsap.context() for React 19 StrictMode safety.
 * Guarantees no element stays trapped at opacity: 0 under reduced motion or tall captures.
 */
export function useHomeGsapChoreography(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // 1. Hero staggered entrance (plays immediately without trapping hero text at low opacity)
      const heroItems = root.querySelectorAll('.gsap-hero-item');
      if (heroItems.length) {
        gsap.fromTo(
          heroItems,
          { y: 14, opacity: 1 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      // 2. Scroll-linked hero parallax (gentle depth shift leaving above-the-fold)
      const heroCopy = root.querySelector('.gsap-hero-copy');
      const heroStage = root.querySelector('.gsap-hero-stage');
      if (heroCopy) {
        gsap.to(heroCopy, {
          y: -36,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }
      if (heroStage) {
        gsap.to(heroStage, {
          y: 42,
          scale: 0.96,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      // 3. Scroll-linked timeline progress line drawing across steps 01 -> 05
      const timelineFill = root.querySelector('.gsap-timeline-fill');
      if (timelineFill) {
        gsap.fromTo(
          timelineFill,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#how-it-works',
              start: 'top 78%',
              end: 'center 42%',
              scrub: 0.5,
            },
          },
        );
      }

      // 4. Staggered ScrollTrigger reveals per section group
      root.querySelectorAll('.gsap-stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.gsap-stagger-item');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 20, opacity: 1 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 92%',
              once: true,
            },
          },
        );
      });

      // 5. Subtle scroll-linked lift on Claims dark feature monolith
      const claimsMonolith = root.querySelector('.gsap-claims-monolith');
      if (claimsMonolith) {
        gsap.fromTo(
          claimsMonolith,
          { y: 24, scale: 0.985 },
          {
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#claims-assistance',
              start: 'top 90%',
              end: 'top 42%',
              scrub: 0.45,
            },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}

/**
 * Scroll-linked hero parallax shared by every inner PageHeader route.
 */
export function usePageHeroParallax(heroRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const ctx = gsap.context(() => {
      const aura = hero.querySelector('.gsap-hero-aura');
      const copy = hero.querySelector('.gsap-hero-copy-block');

      if (aura) {
        gsap.to(aura, {
          yPercent: 22,
          xPercent: -8,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      if (copy) {
        gsap.to(copy, {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }
    }, hero);

    return () => ctx.revert();
  }, [heroRef]);
}

/**
 * Reusable GSAP ScrollTrigger choreography for inner utility and interactive workspace pages.
 * Animates strictly transform properties and keeps opacity visible by default.
 */
export function useSubpageScrollMotion(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const ctx = gsap.context(() => {
      root.querySelectorAll('.gsap-stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.gsap-stagger-item');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 14, opacity: 1 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: { each: 0.03, from: 'start', grid: 'auto' },
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 94%',
              once: true,
            },
          },
        );
      });

      const stage = root.querySelector('.gsap-workbench-stage');
      if (stage) {
        gsap.fromTo(
          stage,
          { y: 18, scale: 0.988 },
          {
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: stage,
              start: 'top 92%',
              end: 'top 40%',
              scrub: 0.4,
            },
          },
        );
      }

      root.querySelectorAll('.gsap-scroll-rule').forEach((rule) => {
        const parent = rule.parentElement ?? rule;
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: parent,
              start: 'top 86%',
              end: 'center 38%',
              scrub: 0.35,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
