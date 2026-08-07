'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { supabase } from '@/lib/supabase';

/* ================================================================== */
/*  MOTION TOKENS — one shared vocabulary so every section moves       */
/*  the same way. Change a curve here and it propagates everywhere.    */
/* ================================================================== */
const EASE_ORGANIC = [0.22, 1, 0.36, 1] as const; // expo-out — confident, no bounce
const EASE_ELASTIC = [0.34, 1.56, 0.64, 1] as const; // slight overshoot — for playful UI (badges, pills)
const SPRING_SNAPPY = { type: 'spring', stiffness: 380, damping: 28, mass: 0.6 } as const;
const SPRING_SOFT = { type: 'spring', stiffness: 200, damping: 24, mass: 0.8 } as const;

/* ------------------------------------------------------------------ */
/*  Reduced-motion hook — shared by every animated piece below         */
/* ------------------------------------------------------------------ */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/*  Scroll Progress Bar — now with a soft leading glow so it reads      */
/*  as an ember burning along the top edge rather than a flat rule.    */
/* ------------------------------------------------------------------ */
function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop;
      const height = h.scrollHeight - h.clientHeight;
      setProgress(height > 0 ? (scrolled / height) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-transparent pointer-events-none">
      <div
        className="relative h-full bg-gradient-to-r from-[#B93A24] via-[#D6482F] to-[#E8753A] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      >
        {/* Leading glow — the "hot tip" of the progress bar */}
        {!reduced && progress > 1 && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#E8753A] blur-md opacity-70" />
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Reveal — scroll-triggered entrance with a subtle blur-focus pull.  */
/*  The blur is what separates "elements sliding in" from "the image   */
/*  is coming into focus", which reads as more considered.             */
/* ------------------------------------------------------------------ */
function Reveal({
  children,
  delay = 0,
  className = '',
  distance = 32,
  blur = true,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  distance?: number;
  blur?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const reduced = usePrefersReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduced ? undefined : { opacity: 0, y: distance, filter: blur ? 'blur(8px)' : 'blur(0px)' }}
      animate={
        reduced
          ? undefined
          : isInView
            ? { opacity: 1, y: 0, filter: 'blur(0px)' }
            : { opacity: 0, y: distance, filter: blur ? 'blur(8px)' : 'blur(0px)' }
      }
      transition={{ duration: 0.7, delay: delay / 1000, ease: EASE_ORGANIC }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Stagger — orchestrates a group of children with one shared timer   */
/*  instead of manually offsetting each Reveal's delay by index.       */
/*  Use StaggerGroup for the wrapper, StaggerItem for each child.       */
/* ------------------------------------------------------------------ */
const staggerContainerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)', scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    scale: 1,
    transition: { duration: 0.6, ease: EASE_ORGANIC },
  },
};

function StaggerGroup({
  children,
  className = '',
  amount = 0.15,
}: {
  children: React.ReactNode;
  className?: string;
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount });
  const reduced = usePrefersReducedMotion();

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={staggerContainerVariants}
      initial="hidden"
      animate={isInView ? 'show' : 'hidden'}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} variants={staggerItemVariants}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Particle Canvas (Background) — now with two parallax depth layers  */
/*  (a slow, dim back layer and a faster, brighter front layer) and a  */
/*  scroll-linked fade so the embers thin out once you're deep in the  */
/*  page rather than burning at full density behind every section.     */
/* ------------------------------------------------------------------ */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const scrollFade = useRef(1);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: {
      x: number; y: number; size: number; speedX: number; speedY: number;
      baseOpacity: number; twinkleSpeed: number; twinklePhase: number; layer: 0 | 1;
    }[] = [];
    let frameId = 0;
    let t = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const initParticles = () => {
      particles = [];
      const count = Math.min(Math.floor((width * height) / 5000), 180);
      for (let i = 0; i < count; i++) {
        const layer: 0 | 1 = Math.random() > 0.6 ? 1 : 0; // ~40% foreground
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: (Math.random() * 2.4 + 0.6) * (layer === 1 ? 1.3 : 0.8),
          speedX: (Math.random() - 0.5) * 0.6,
          speedY: -(Math.random() * 0.7 + 0.2) * (layer === 1 ? 1.4 : 0.7),
          baseOpacity: (Math.random() * 0.45 + 0.15) * (layer === 1 ? 1.1 : 0.65),
          twinkleSpeed: Math.random() * 2 + 1,
          twinklePhase: Math.random() * Math.PI * 2,
          layer,
        });
      }
    };

    // Fade embers out gradually over the first ~2 viewport heights of
    // scroll so the effect reads as "the hero's atmosphere", not wallpaper.
    const onScroll = () => {
      const scrolled = window.scrollY;
      const fadeRange = window.innerHeight * 1.6;
      scrollFade.current = Math.max(0.18, 1 - scrolled / fadeRange);
    };

    const draw = () => {
      t += 0.02;
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = twinkle > 0.7 ? '#E8753A' : '#D6482F';
        ctx.globalAlpha = p.baseOpacity * (0.5 + twinkle * 0.5) * scrollFade.current;
        ctx.fill();
        p.x += p.speedX + Math.sin(t + p.twinklePhase) * 0.15;
        p.y += p.speedY;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
      });
      ctx.globalAlpha = 1;
      frameId = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      initParticles();
    };

    resize();
    initParticles();
    draw();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frameId);
    };
  }, [reduced]);

  if (reduced) return null;
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" aria-hidden="true" />;
}

/* ------------------------------------------------------------------ */
/*  TiltCard — pointer-driven 3D tilt + glow + a diagonal shine sweep  */
/*  on entry so hover feels like polished glass catching light, not    */
/*  just a plain rotation. Skips all transforms under reduced motion.  */
/* ------------------------------------------------------------------ */
function TiltCard({
  children,
  className = '',
  strength = 8,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 350, damping: 20, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 350, damping: 20, mass: 0.6 });
  const scale = useSpring(1, SPRING_SNAPPY);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const shineOpacity = useSpring(0, { stiffness: 300, damping: 30 });
  const glowBg = useTransform(
    [glowX, glowY],
    ([x, y]) => `radial-gradient(220px circle at ${x}% ${y}%, rgba(214,72,47,0.18), transparent 70%)`
  );
  const shineBg = useTransform(
    [glowX, glowY],
    ([x, y]) => `linear-gradient(115deg, transparent 30%, rgba(201,162,75,0.14) ${Number(x)}%, transparent 60%)`
  );

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * strength);
    rawRotateX.set((0.5 - py) * strength);
    glowX.set(px * 100);
    glowY.set(py * 100);
  }

  function handleEnter() {
    if (reduced) return;
    scale.set(1.03);
    shineOpacity.set(1);
  }

  function handleLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    scale.set(1);
    shineOpacity.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={reduced ? undefined : { rotateX, rotateY, scale, transformPerspective: 800 }}
      className={`relative ${className}`}
    >
      {!reduced && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-200"
            style={{ background: glowBg }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden"
            style={{ background: shineBg, opacity: shineOpacity }}
          />
        </>
      )}
      <div className="relative">{children}</div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  MagneticButton — CTAs gently pull toward the cursor on approach,   */
/*  then snap back on leave. A small, tasteful signature interaction   */
/*  reserved for the two or three buttons that matter most.            */
/* ------------------------------------------------------------------ */
function MagneticButton({
  children,
  className = '',
  strength = 0.35,
  as: Component = motion.div,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  as?: any;
  [key: string]: any;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const x = useSpring(0, SPRING_SOFT);
  const y = useSpring(0, SPRING_SOFT);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    x.set(relX * strength);
    y.set(relY * strength);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <Component
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={reduced ? undefined : { x, y }}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
}

/* ------------------------------------------------------------------ */
/*  AnimatedNumber — count-up used by the pricing toggle, now with a   */
/*  brief scale "tick" so a price change feels like a mechanical       */
/*  counter flipping rather than text silently rewriting itself.       */
/* ------------------------------------------------------------------ */
function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const scale = useSpring(1, { stiffness: 400, damping: 15 });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) {
      node.textContent = String(value);
      return;
    }
    const from = Number(node.textContent) || 0;
    scale.set(1.12);
    const settle = setTimeout(() => scale.set(1), 120);
    const controls = animate(from, value, {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (node) node.textContent = String(Math.round(v));
      },
    });
    return () => {
      controls.stop();
      clearTimeout(settle);
    };
  }, [value, reduced]);

  return (
    <motion.span ref={ref} className={className} style={reduced ? undefined : { display: 'inline-block', scale }}>
      {value}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/*  Live Demo Modal — Premium, gallery-style image viewer, now with a  */
/*  staggered header→image→footer entrance instead of one flat pop.    */
/* ------------------------------------------------------------------ */
function DemoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.5, ease: EASE_ORGANIC }}
            className="fixed inset-0 z-[100] bg-[#0F0D0C]/90 backdrop-blur-xl"
            onClick={onClose}
          />

          <motion.div
            initial={reduced ? undefined : { scale: 0.94, opacity: 0, y: 40 }}
            animate={reduced ? undefined : { scale: 1, opacity: 1, y: 0 }}
            exit={reduced ? undefined : { scale: 0.94, opacity: 0, y: 40 }}
            transition={reduced ? { duration: 0.01 } : { type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-4 md:inset-8 lg:inset-12 z-[101] flex items-center justify-center pointer-events-none"
            role="dialog"
            aria-modal="true"
            aria-label="Menu preview"
          >
            <div
              className="w-full max-w-4xl max-h-[90vh] bg-[#0F0D0C] rounded-2xl shadow-[0_0_80px_rgba(214,72,47,0.15)] overflow-hidden pointer-events-auto flex flex-col border border-[#2E2521]/30"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                initial={reduced ? undefined : { opacity: 0, y: -12 }}
                animate={reduced ? undefined : { opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.12, duration: 0.4, ease: EASE_ORGANIC }}
                className="relative flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#161210] to-[#1C1714] border-b border-[#2E2521]/50"
              >
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A24B]/40 to-transparent" />
                <div>
                  <h2 className="text-xl font-bold font-display text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                    ✦ Menu Preview
                  </h2>
                  <p className="font-ticket text-[10px] text-[#C9A24B]/60 tracking-[0.3em] uppercase mt-0.5">
                    Live Demo · Ember
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-white/5 transition-colors duration-300 text-[#A79A8D] hover:text-white group"
                  aria-label="Close menu"
                >
                  <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>

              <motion.div
                initial={reduced ? undefined : { opacity: 0, scale: 0.98 }}
                animate={reduced ? undefined : { opacity: 1, scale: 1 }}
                transition={{ delay: reduced ? 0 : 0.2, duration: 0.45, ease: EASE_ORGANIC }}
                className="flex-1 overflow-auto p-4 md:p-6 bg-[#0F0D0C] flex items-center justify-center relative"
              >
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#D6482F]/5 via-transparent to-[#C9A24B]/5" />
                <img
                  src="/demo-menu.png"
                  alt="Live menu preview"
                  className="w-full h-auto max-h-[70vh] object-contain rounded-xl shadow-[0_0_60px_rgba(214,72,47,0.08)] ring-1 ring-[#2E2521]/20"
                  loading="lazy"
                  style={{ boxShadow: '0 20px 80px rgba(0,0,0,0.6)' }}
                />
              </motion.div>

              <motion.div
                initial={reduced ? undefined : { opacity: 0 }}
                animate={reduced ? undefined : { opacity: 1 }}
                transition={{ delay: reduced ? 0 : 0.3, duration: 0.4 }}
                className="relative px-6 py-2.5 bg-[#161210] border-t border-[#2E2521]/40 flex items-center justify-between"
              >
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A24B]/20 to-transparent" />
                <span className="font-ticket text-[10px] text-[#A79A8D]/50 tracking-[0.15em] flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-[#C9A24B]/30" />
                  QR code ready
                </span>
                <span className="font-ticket text-[10px] text-[#A79A8D]/50 tracking-[0.15em] flex items-center gap-2">
                  Updated instantly
                  <span className="w-1 h-1 rounded-full bg-[#C9A24B]/30" />
                </span>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  NavLink — underline is a single shared layoutId so the indicator   */
/*  glides between links instead of each having its own static bar.    */
/*  This is the "connected motion language" the nav borrows from the   */
/*  pricing toggle further down the page.                              */
/* ------------------------------------------------------------------ */
function NavLink({ href, label }: { href: string; label: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative text-sm font-medium text-[#F5F1EC]/80 hover:text-white transition-colors duration-300 py-1 text-shadow-soft"
    >
      {label}
      <span
        className="absolute left-0 -bottom-0.5 h-px bg-[#C9A24B] transition-all duration-300 ease-out"
        style={{ width: hovered ? '100%' : '0%' }}
      />
    </a>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Landing Page Component                                        */
/* ------------------------------------------------------------------ */
export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const heroReduced = usePrefersReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: stepsProgress } = useScroll({
    target: stepsRef,
    offset: ['start 75%', 'end 55%'],
  });
  const lineScale = useSpring(stepsProgress, { stiffness: 120, damping: 24 });

  // Hero parallax: background drifts slower than scroll, copy drifts
  // slightly faster and fades — a cheap depth cue that only touches
  // transform/opacity so it stays on the compositor thread.
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroProgress, [0, 1], [0, 120]);
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, 60]);
  const heroCopyOpacity = useTransform(heroProgress, [0, 0.7], [1, 0]);

  const [isDemoOpen, setIsDemoOpen] = useState(false);
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsLoggedIn(!!session);
    };
    checkAuth();
  }, []);

  const [navSolid, setNavSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className="min-h-screen text-[#F5F1EC] overflow-x-hidden bg-fixed bg-cover bg-center bg-no-repeat font-body"
      style={{ backgroundImage: "url('/templates/bg.jpg')" }}
    >
      <ScrollProgress />
      <ParticleCanvas />

      {/* -------------------------------------------------------------- */}
      {/*  Navbar — glass deepens on scroll; logo bars breathe on hover   */}
      {/* -------------------------------------------------------------- */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE_ORGANIC }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          navSolid
            ? 'bg-[#0F0D0C]/92 backdrop-blur-2xl py-2.5 shadow-[0_1px_0_rgba(201,162,75,0.06)_inset,0_12px_32px_-16px_rgba(0,0,0,0.6)]'
            : 'bg-transparent py-4'
        }`}
      >
        <div
          className="absolute bottom-0 left-0 right-0 h-px transition-opacity duration-500"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(201,162,75,0.5) 50%, transparent)',
            opacity: navSolid ? 1 : 0.4,
          }}
        />

        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="flex items-end gap-[3px] h-6" aria-hidden="true">
              <span className="w-px h-3 bg-[#C9A24B]/70 group-hover:h-4 transition-all duration-300 ease-out" />
              <span className="w-px h-6 bg-[#C9A24B] group-hover:scale-y-110 origin-bottom transition-transform duration-300 ease-out" />
              <span className="w-px h-4 bg-[#C9A24B]/70 group-hover:h-5 transition-all duration-300 ease-out delay-75" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-2xl font-semibold tracking-tight text-white font-display group-hover:text-[#D6482F] transition-colors duration-300 text-shadow-soft">
                Ember
              </span>
              <span className="font-ticket text-[10px] tracking-[0.22em] uppercase text-[#C9A24B]/80 hidden sm:inline mt-0.5">
                Ignite your menu
              </span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <NavLink href="#features" label="Features" />
            <NavLink href="#how-it-works" label="How It Works" />
            <NavLink href="#pricing" label="Pricing" />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={isLoggedIn ? '/dashboard' : '/login'}
              className="hidden sm:inline-flex text-sm font-medium text-[#F5F1EC]/80 hover:text-white transition-colors duration-300 px-3 py-2 text-shadow-soft"
            >
              {isLoggedIn ? 'Dashboard' : 'Sign In'}
            </Link>
            <motion.div whileHover={heroReduced ? undefined : { scale: 1.045 }} whileTap={heroReduced ? undefined : { scale: 0.96 }} transition={SPRING_SNAPPY}>
              <Link
                href={isLoggedIn ? '/dashboard' : '/signup'}
                className="bg-[#D6482F] hover:bg-[#B93A24] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-300 shadow-lg shadow-[#D6482F]/20 hover:shadow-[#D6482F]/40"
              >
                {isLoggedIn ? 'Dashboard' : 'Sign Up Free'}
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* -------------------------------------------------------------- */}
      {/*  Hero Section — parallax photograph background                 */}
      {/* -------------------------------------------------------------- */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden pt-20">
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/hero/herobg.jpg')",
            filter: 'brightness(0.5) saturate(1.15) contrast(1.08)',
            y: heroReduced ? 0 : heroBgY, // scroll-linked drift — depth cue, GPU-only
          }}
          initial={heroReduced ? undefined : { scale: 1 }}
          animate={heroReduced ? undefined : { scale: 1.08 }}
          transition={heroReduced ? undefined : { duration: 22, ease: 'easeOut' }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/82 to-[#0F0D0C]/48" />
        <div
          className="absolute inset-0 opacity-40 mix-blend-multiply"
          style={{ background: 'linear-gradient(115deg, #0F0D0C 10%, transparent 45%, rgba(198,110,45,0.35) 100%)' }}
        />
        <div className="absolute inset-0 opacity-30" style={{ background: 'radial-gradient(120% 90% at 50% 100%, rgba(0,0,0,0.75) 0%, transparent 60%)' }} />

        <div className="absolute left-[10%] bottom-[8%] pointer-events-none z-[2] w-72 h-72 md:w-96 md:h-96">
          <motion.div
            className="w-full h-full rounded-full bg-[#D6482F] blur-3xl"
            animate={
              heroReduced
                ? { opacity: 0.12 }
                : { opacity: [0.1, 0.2, 0.1], scale: [1, 1.1, 1] }
            }
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <motion.div
          style={heroReduced ? undefined : { y: heroCopyY, opacity: heroCopyOpacity }}
          className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 w-full grid lg:grid-cols-[1.05fr_0.95fr] gap-14 lg:gap-20 items-center py-24 lg:py-0"
        >
          <div className="space-y-8 text-center lg:text-left">

            {/* --- BADGE --- */}
            <Reveal>
              <motion.span
                whileHover={heroReduced ? undefined : { scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="inline-block font-ticket text-[11px] tracking-[0.22em] uppercase text-[#C9A24B] border border-[#C9A24B]/30 rounded-full px-5 py-1.5 bg-[#C9A24B]/5 backdrop-blur-sm"
              >
                Table No. 01 · Est. 2026
              </motion.span>
            </Reveal>

            {/* --- HEADLINE --- */}
            <Reveal delay={80} distance={44}>
              <h1 className="text-[2.75rem] leading-[1.05] md:text-6xl lg:text-7xl xl:text-[4.6rem] font-semibold font-display text-white text-shadow-hero">
                Your menu,
                <span className="relative inline-block">
                  <span className="text-[#E8753A] italic block mt-1.5">served digitally</span>
                  {/* Underline draws in after the headline settles — a small
                      flourish that reinforces "digitally" without a whole
                      new animated element */}
                  {!heroReduced && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.9, duration: 0.7, ease: EASE_ORGANIC }}
                      className="absolute left-0 -bottom-1 h-[3px] w-full origin-left bg-gradient-to-r from-[#D6482F] to-transparent rounded-full"
                    />
                  )}
                </span>
              </h1>
            </Reveal>

            {/* --- SUBTITLE with Gold Line --- */}
            <Reveal delay={200}>
              <div className="relative">
                <div className="hidden lg:block absolute -left-12 top-1/2 -translate-y-1/2 w-10 h-[1.5px] bg-gradient-to-r from-[#C9A24B]/0 via-[#C9A24B]/60 to-[#C9A24B]/0" />
                <p className="text-[#F5F1EC]/80 text-lg md:text-xl max-w-xl mx-auto lg:mx-0 leading-relaxed font-serif italic tracking-wide [text-shadow:0_0_60px_rgba(214,72,47,0.08)]">
                  No design skills needed. Update prices instantly. A QR code for every table.
                </p>
              </div>
            </Reveal>

            {/* --- BUTTONS: Elegant Pill Style, magnetic on desktop --- */}
            <Reveal delay={320}>
              <div className="flex flex-wrap justify-center lg:justify-start items-center gap-4 pt-2">

                {/* --- PRIMARY CTA --- */}
                <MagneticButton strength={0.25} className="relative group inline-block">
                  <div className="absolute -inset-1 bg-[#D6482F]/25 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <motion.div whileTap={heroReduced ? undefined : { scale: 0.95 }}>
                    <Link
                      href={isLoggedIn ? '/dashboard' : '/signup'}
                      className="relative inline-block bg-gradient-to-r from-[#D6482F] to-[#E8753A] hover:from-[#B93A24] hover:to-[#D6482F] text-white px-9 py-3.5 rounded-full text-base font-medium tracking-wide transition-all duration-300 shadow-lg shadow-[#D6482F]/25 hover:shadow-[0_8px_40px_-4px_rgba(214,72,47,0.55)] whitespace-nowrap"
                    >
                      {isLoggedIn ? 'Dashboard' : 'Start your menu — free'}
                    </Link>
                  </motion.div>
                </MagneticButton>

                {/* --- SECONDARY CTA: Opens Live Demo Modal --- */}
                <MagneticButton
                  strength={0.25}
                  as={motion.button}
                  onClick={() => setIsDemoOpen(true)}
                  whileTap={heroReduced ? undefined : { scale: 0.95 }}
                  className="group inline-flex items-center gap-2.5 border border-[#C9A24B]/30 hover:border-[#C9A24B] px-8 py-3.5 rounded-full text-base font-medium text-[#F5F1EC]/80 hover:text-white transition-all duration-300 hover:bg-[#C9A24B]/10 backdrop-blur-sm whitespace-nowrap cursor-pointer"
                >
                  <span>See a live demo</span>
                  <svg
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-[#C9A24B]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </MagneticButton>

              </div>
            </Reveal>

            {/* --- TRUST BADGE --- */}
            <Reveal delay={420} distance={16}>
              <div className="flex items-center justify-center lg:justify-start gap-3 text-xs tracking-wider text-[#F5F1EC]/55 pt-1 font-ticket">
                <span className="w-1 h-1 rounded-full bg-[#C9A24B]/50" />
                <span>No credit card required. Free to start.</span>
                <span className="w-1 h-1 rounded-full bg-[#C9A24B]/50" />
              </div>
            </Reveal>

          </div>

          {/* QR Code Mockup */}
          <div className="flex justify-center lg:justify-end">
            <Reveal delay={140}>
              <TiltCard strength={12} className="cursor-default">
                <div className="w-64 md:w-72 rounded-sm bg-[#F7F0E4] text-[#0F0D0C] p-6 shadow-luxury-lg">
                  <div className="text-center text-xs tracking-[0.3em] uppercase text-black/50 mb-3 font-display italic">Ember</div>
                  <div className="rule-dashed-light my-3" />
                  <div className="relative mx-auto w-32 h-32 bg-black/90 overflow-hidden rounded-sm">
                    <div className="grid grid-cols-8 grid-rows-8 w-full h-full p-2 gap-0.5">
                      {Array.from({ length: 64 }).map((_, i) => {
                        const c = (i * 7 + 13) % 3 === 0 ? 1 : 0;
                        return <div key={i} className={c ? 'bg-[#F7F0E4]' : 'bg-transparent'} />;
                      })}
                    </div>
                    <div className="absolute left-0 right-0 top-0 h-[2px] bg-[#D6482F] shadow-lg shadow-[#D6482F] motion-safe:animate-[scan_1.6s_ease-in-out_infinite]" />
                  </div>
                  <div className="rule-dashed-light my-3" />
                  <div className="font-ticket text-xs space-y-1.5 text-black/70">
                    <div className="flex justify-between"><span>Table</span><span className="font-bold">04</span></div>
                    <div className="flex justify-between"><span>Menu</span><span className="font-bold text-[#D6482F]">Live</span></div>
                    <div className="flex justify-between"><span>Updated</span><span className="font-bold">Now</span></div>
                  </div>
                </div>
                <div className="absolute -bottom-3 -right-3 w-full h-full rounded-sm border border-[#2E2521]/40 -z-10" />
              </TiltCard>
            </Reveal>
          </div>
        </motion.div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          animate={heroReduced ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="font-ticket text-xs text-[#F5F1EC]/70 tracking-wider uppercase">Scroll</span>
          <svg className="w-5 h-5 text-[#F5F1EC]/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </motion.div>
      </section>

      {/* -------------------------------------------------------------- */}
      {/*  Features Section — cards now stagger in as one group           */}
      {/* -------------------------------------------------------------- */}
      <section id="features" className="relative py-24 md:py-36">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16 md:mb-20">
            <Reveal>
              <span className="inline-block font-ticket text-xs tracking-[0.22em] uppercase text-[#C9A24B] mb-4">The Menu</span>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold font-display text-white mb-4 tracking-tight">Everything on the menu</h2>
            </Reveal>
            <Reveal delay={160}>
              <p className="text-[#A79A8D] text-lg max-w-xl mx-auto leading-relaxed">Six courses, one subscription. Everything you need to serve your guests digitally.</p>
            </Reveal>
          </div>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {FEATURES.map((feature) => (
              <StaggerItem key={feature.title}>
                <TiltCard
                  strength={6}
                  className="group bg-[#161210] border border-[#2E2521]/60 rounded-xl p-7 md:p-9 transition-colors duration-500 hover:border-[#D6482F]/40 cursor-default h-full"
                >
                  <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-[#D6482F]/10 text-[#D6482F] mb-6 text-2xl group-hover:bg-[#D6482F]/20 group-hover:scale-110 transition-all duration-300">
                    {feature.icon}
                  </div>
                  <div className="flex items-baseline gap-3 mb-3">
                    <h3 className="text-lg font-semibold text-white font-display">{feature.title}</h3>
                    {feature.tag === 'Pro' ? (
                      <span className="font-ticket text-[10px] uppercase tracking-[0.15em] font-bold text-[#0F0D0C] bg-[#C9A24B] rounded-full px-2 py-0.5">
                        Pro
                      </span>
                    ) : (
                      <span className="font-ticket text-[10px] uppercase tracking-[0.15em] text-[#A79A8D]">
                        Included
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#A79A8D] leading-relaxed">{feature.desc}</p>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* -------------------------------------------------------------- */}
      {/*  How It Works                                                   */}
      {/* -------------------------------------------------------------- */}
      <section id="how-it-works" className="relative py-24 md:py-36" ref={stepsRef}>
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16 md:mb-20">
            <Reveal>
              <span className="inline-block font-ticket text-xs tracking-[0.22em] uppercase text-[#C9A24B] mb-4">The Process</span>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold font-display text-white mb-4 tracking-tight">Get started in 3 minutes</h2>
            </Reveal>
            <Reveal delay={160}>
              <p className="text-[#A79A8D] text-lg max-w-xl mx-auto leading-relaxed">From signup to your first QR code — faster than a coffee pour.</p>
            </Reveal>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
            <div className="hidden md:block absolute top-7 left-[16.6%] right-[16.6%] h-px bg-[#2E2521]" aria-hidden="true">
              <motion.div className="h-full bg-gradient-to-r from-[#D6482F] to-[#E8753A] origin-left" style={{ scaleX: lineScale }} />
            </div>
            {STEPS.map((step, i) => (
              <Reveal key={step.number} delay={i * 110}>
                <div className="text-center group relative">
                  <div className="relative inline-flex mb-6 z-10">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center font-ticket text-lg font-bold transition-transform duration-500 group-hover:scale-110 bg-gradient-to-br from-[#D6482F] to-[#E8753A] text-[#F5EFE6] shadow-lg shadow-[#D6482F]/30">
                      {step.number}
                    </div>
                    <div className="absolute inset-0 rounded-full border border-[#D6482F]/30 motion-safe:animate-pulse" />
                  </div>
                  <motion.div
                    whileHover={heroReduced ? undefined : { y: -4 }}
                    transition={SPRING_SOFT}
                    className="relative mx-auto w-full max-w-xs h-40 rounded-lg overflow-hidden mb-5 border border-[#2E2521]/40 bg-[#161210] flex items-center justify-center text-6xl"
                  >
                    {step.img}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C]/60 via-transparent to-transparent" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-white font-display mb-3">{step.title}</h3>
                  <p className="text-sm text-[#A79A8D] leading-relaxed max-w-xs mx-auto">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- */}
      {/*  Pricing                                                        */}
      {/* -------------------------------------------------------------- */}
      <section id="pricing" className="relative py-24 md:py-36">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <Reveal>
              <span className="inline-block font-ticket text-xs tracking-[0.22em] uppercase text-[#C9A24B] mb-4">Pricing</span>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold font-display text-white mb-4 tracking-tight">Simple pricing</h2>
            </Reveal>
            <Reveal delay={160}>
              <p className="text-[#A79A8D] text-lg max-w-xl mx-auto leading-relaxed">Start free, upgrade when you grow. No hidden fees, no surprises.</p>
            </Reveal>
          </div>

          <Reveal delay={200} className="flex justify-center mb-14">
            <div className="inline-flex items-center bg-[#161210] border border-[#2E2521]/60 rounded-full p-1 text-sm">
              {(['monthly', 'yearly'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setBilling(option)}
                  className={`relative px-4 py-1.5 rounded-full font-medium transition-colors ${
                    billing === option ? 'text-white' : 'text-[#A79A8D] hover:text-white'
                  }`}
                >
                  {billing === option && (
                    <motion.span
                      layoutId="billing-pill"
                      className="absolute inset-0 bg-gradient-to-r from-[#D6482F] to-[#E8753A] rounded-full -z-10"
                      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                    />
                  )}
                  {option === 'monthly' ? 'Monthly' : 'Yearly · 2 months free'}
                </button>
              ))}
            </div>
          </Reveal>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7 items-start">
            {PRICING.map((plan) => (
              <StaggerItem key={plan.name}>
                <motion.div
                  whileHover={heroReduced || !plan.ctaLink ? undefined : { y: -6 }}
                  transition={SPRING_SOFT}
                  className={`relative rounded-xl p-7 md:p-9 text-center transition-[border-color,box-shadow] duration-500 ${
                    plan.highlighted
                      ? 'border-2 border-[#D6482F] bg-gradient-to-b from-[#1D1210] to-[#161210] shadow-luxury-lg md:-translate-y-2'
                      : plan.ctaLink
                        ? 'border border-[#2E2521]/50 bg-[#161210] hover:border-[#2E2521]/80 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.6)]'
                        : 'border border-[#2E2521]/30 bg-[#161210]/60 opacity-80'
                  }`}
                >
                  {plan.highlighted && (
                    <motion.span
                      initial={{ rotate: -3 }}
                      whileHover={heroReduced ? undefined : { rotate: 0, scale: 1.05 }}
                      transition={SPRING_SNAPPY}
                      className="absolute -top-3.5 right-6 font-ticket text-[10px] uppercase tracking-[0.15em] font-bold text-[#0F0D0C] bg-[#C9A24B] border border-dashed border-[#0F0D0C]/30 rounded-sm px-3 py-1 shadow-md inline-block"
                    >
                      {plan.badge}
                    </motion.span>
                  )}
                  <h3 className="text-lg font-semibold text-white font-display mb-1">{plan.name}</h3>
                  <div className="mt-4 mb-6">
                    <span className="text-4xl md:text-5xl font-semibold text-white font-display tabular-nums">
                      <AnimatedNumber value={billing === 'monthly' ? plan.monthly : plan.yearly} />
                    </span>
                    <span className="font-ticket text-sm text-[#A79A8D] ml-1">DT/{billing === 'monthly' ? 'month' : 'year'}</span>
                  </div>
                  <div className="rule-dashed my-5" />
                  <ul className="space-y-3 text-sm text-[#A79A8D] text-left">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-baseline gap-3">
                        <svg className="w-4 h-4 text-[#D6482F] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.ctaLink ? (
                    <Link
                      href={plan.ctaLink}
                      className={`mt-7 inline-block w-full px-6 py-3 rounded-lg font-semibold transition-all duration-300 whitespace-nowrap ${
                        plan.highlighted
                          ? 'bg-[#D6482F] hover:bg-[#B93A24] text-white shadow-lg shadow-[#D6482F]/30 hover:shadow-[#D6482F]/50'
                          : 'border border-[#2E2521] hover:border-[#C9A24B]/60 text-white hover:text-[#C9A24B]'
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="mt-7 inline-block w-full px-6 py-3 rounded-lg font-semibold whitespace-nowrap border border-[#2E2521] text-[#A79A8D] cursor-not-allowed"
                    >
                      {plan.cta}
                    </button>
                  )}
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
          <Reveal delay={200}>
            <p className="text-center font-ticket text-sm text-[#A79A8D] mt-8">🇹🇳 Prices in Tunisian Dinar. No hidden fees.</p>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- */}
      {/*  CTA                                                            */}
      {/* -------------------------------------------------------------- */}
      <section className="relative py-28 md:py-40 overflow-hidden">
        <div className="absolute inset-0 bg-[#0F0D0C]">
          <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(60% 50%, rgba(214, 72, 47, 0.15) 0%, transparent 70%)' }} />
          <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(50% 40% at 30% 60%, rgba(201, 162, 75, 0.1) 0%, transparent 60%)' }} />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 text-center">
          <Reveal>
            <span className="inline-block font-ticket text-xs tracking-[0.22em] uppercase text-[#C9A24B] mb-6">The Invitation</span>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold font-display text-white mb-5 tracking-tight">Ready to digitize your menu?</h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="text-[#A79A8D] text-lg md:text-xl max-w-lg mx-auto mb-10 leading-relaxed">
              Join hundreds of restaurants in Tunisia already using Ember to serve their guests.
            </p>
          </Reveal>
          <Reveal delay={300}>
            <MagneticButton strength={0.2} as={motion.div} className="inline-block cta-pulse rounded-xl">
              <motion.div whileHover={heroReduced ? undefined : { scale: 1.05 }} whileTap={heroReduced ? undefined : { scale: 0.96 }} transition={SPRING_SNAPPY}>
                <Link
                  href={isLoggedIn ? '/dashboard' : '/signup'}
                  className="inline-block bg-[#D6482F] hover:bg-[#B93A24] text-white px-10 py-4 rounded-xl text-xl font-semibold transition-colors duration-300 whitespace-nowrap"
                >
                  {isLoggedIn ? 'Go to Dashboard' : "Get started — it's free"}
                </Link>
              </motion.div>
            </MagneticButton>
          </Reveal>
          <Reveal delay={400}>
            <p className="font-ticket text-sm text-[#A79A8D] mt-5">No credit card required. Cancel anytime.</p>
          </Reveal>
          <Reveal delay={500}>
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-[#A79A8D]">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['A', 'B', 'C', 'D', 'E'].map((letter, i) => (
                    <motion.div
                      key={letter}
                      initial={{ opacity: 0, scale: 0.6, x: -8 }}
                      whileInView={{ opacity: 1, scale: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08, ...SPRING_SNAPPY }}
                      className="w-8 h-8 rounded-full border-2 border-[#0F0D0C] flex items-center justify-center font-ticket text-xs font-bold"
                      style={{
                        background: i % 2 === 0
                          ? 'linear-gradient(135deg, #D6482F, #E8753A)'
                          : 'linear-gradient(135deg, #C9A24B, #D4B76A)',
                        color: '#F5EFE6',
                      }}
                    >
                      {letter}
                    </motion.div>
                  ))}
                </div>
                <span className="ml-2"><strong className="text-white font-semibold">100+</strong> restaurants in Tunisia</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- */}
      {/*  Footer                                                         */}
      {/* -------------------------------------------------------------- */}
      <footer className="relative border-t border-[#2E2521]/40 bg-[#161210]/60">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(201, 162, 75, 0.4), transparent)' }} />
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-14 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 mb-12">
            <div className="md:col-span-1">
              <Link href="/" className="inline-block text-2xl font-semibold tracking-tight text-white font-display mb-3 hover:text-[#D6482F] transition-colors duration-300">
                Ember
              </Link>
              <p className="text-sm text-[#A79A8D] leading-relaxed mb-4">Ignite your menu. The digital menu platform for modern restaurants.</p>
              <div className="flex items-center gap-3">
                <motion.a whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }} transition={SPRING_SNAPPY} href="#" className="w-9 h-9 rounded-lg bg-[#2E2521]/40 flex items-center justify-center text-[#A79A8D] hover:text-white hover:bg-[#2E2521]/60 transition-colors duration-300" aria-label="Twitter">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </motion.a>
                <motion.a whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }} transition={SPRING_SNAPPY} href="#" className="w-9 h-9 rounded-lg bg-[#2E2521]/40 flex items-center justify-center text-[#A79A8D] hover:text-white hover:bg-[#2E2521]/60 transition-colors duration-300" aria-label="Instagram">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </motion.a>
              </div>
            </div>
            <div>
              <h4 className="font-ticket text-sm font-bold text-white mb-4 uppercase tracking-wide">Product</h4>
              <ul className="space-y-2.5">
                <li><a href="#features" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Features</a></li>
                <li><a href="#pricing" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Pricing</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Templates</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Analytics</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-ticket text-sm font-bold text-white mb-4 uppercase tracking-wide">Company</h4>
              <ul className="space-y-2.5">
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">About</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Blog</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Careers</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-ticket text-sm font-bold text-white mb-4 uppercase tracking-wide">Legal</h4>
              <ul className="space-y-2.5">
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Privacy Policy</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Terms of Service</a></li>
                <li><a href="#" className="text-sm text-[#A79A8D] hover:text-white transition-colors duration-300">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-[#2E2521]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-[#A79A8D]">
              <span className="font-display font-semibold text-white">Ember</span>
              <span>© 2026</span>
            </div>
            <div className="text-sm text-[#A79A8D]">🇹🇳 Made with warmth in Tunisia</div>
          </div>
        </div>
      </footer>
      <DemoModal isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} />

      {/* Global animation styles */}
      <style jsx global>{`
        @keyframes scan {
          0% { top: 0%; opacity: 1; }
          50% { top: 100%; opacity: 0.6; }
          100% { top: 0%; opacity: 1; }
        }
        @keyframes cta-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(214, 72, 47, 0.5); }
          50% { box-shadow: 0 0 34px 8px rgba(214, 72, 47, 0.5); }
        }
        .cta-pulse {
          animation: cta-pulse 1.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cta-pulse { animation: none; }
        }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Content — unchanged word-for-word                                   */
/* ------------------------------------------------------------------ */
const FEATURES = [
  { icon: '📱', title: 'QR Code Generator', desc: 'Generate a unique code for each table. Guests scan and see your menu instantly.', tag: 'Included' },
  { icon: '🎨', title: '4 Menu Templates', desc: 'Modern, Vintage, Minimalist, or Neon — pick the style that fits your restaurant.', tag: 'Included' },
  { icon: '🖼️', title: 'Logo Upload', desc: 'Your logo appears at the top of every menu your guests open.', tag: 'Included' },
  { icon: '📊', title: 'View Analytics', desc: 'See how many guests are viewing your menu, and when they visit most.', tag: 'Pro' },
  { icon: '🌙', title: 'Arabic Support', desc: 'Full right-to-left layout for Arabic menus with elegant typography.', tag: 'Pro' },
  { icon: '⚡', title: 'Instant Updates', desc: 'Change a price and it is live on every table before the next order.', tag: 'Included' },
];

const STEPS = [
  { number: '01', title: 'Sign Up', desc: 'Create your free account in seconds. No credit card needed, no commitments.', img: '📝' },
  { number: '02', title: 'Add Your Menu', desc: 'Add categories, items, descriptions, and prices. Drag to reorder effortlessly.', img: '🍽️' },
  { number: '03', title: 'Share & Earn', desc: 'Print your QR code, set it on the table. Guests scan and order in seconds.', img: '📱' },
];

type Plan = {
  name: string;
  monthly: number;
  yearly: number;
  features: string[];
  cta: string;
  highlighted: boolean;
  ctaLink: string | null;
  badge?: string;
};

const PRICING: Plan[] = [
  {
    name: 'Free', monthly: 0, yearly: 0,
    features: ['1 template', 'QR code (watermarked)', 'Basic analytics', 'Up to 20 items'],
    cta: 'Start Free', highlighted: false, ctaLink: '/signup',
  },
  {
    name: 'Pro', monthly: 10, yearly: 100,
    features: ['All 4 templates', 'Unlimited QR codes', 'Logo upload', 'Full analytics', 'Arabic support', 'Unlimited items'],
    cta: 'Start Pro', highlighted: true, ctaLink: '/signup', badge: "Chef's Pick",
  },
  {
    name: 'Premium', monthly: 25, yearly: 250,
    features: ['Everything in Pro', 'Multiple menus', 'Priority support', 'Custom domain', 'Team access'],
    cta: 'Coming Soon', highlighted: false, ctaLink: null,
  },
];