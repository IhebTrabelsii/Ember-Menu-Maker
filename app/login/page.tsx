'use client';

import { createClient } from '@supabase/supabase-js';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform, Easing } from 'framer-motion';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

/* ------------------------------------------------------------------ */
/*  Reduced-motion hook                                               */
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
/*  Particle Canvas (embers)                                          */
/* ------------------------------------------------------------------ */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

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
      baseOpacity: number; twinkleSpeed: number; twinklePhase: number;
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
      const count = Math.min(Math.floor((width * height) / 5200), 150);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 2.4 + 0.6,
          speedX: (Math.random() - 0.5) * 0.6,
          speedY: -(Math.random() * 0.7 + 0.2),
          baseOpacity: Math.random() * 0.45 + 0.15,
          twinkleSpeed: Math.random() * 2 + 1,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    };

    const draw = () => {
      t += 0.02;
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = twinkle > 0.7 ? '#E8753A' : '#D6482F';
        ctx.globalAlpha = p.baseOpacity * (0.5 + twinkle * 0.5);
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

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
    };
  }, [reduced]);

  if (reduced) return null;
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" aria-hidden="true" />;
}

/* ------------------------------------------------------------------ */
/*  TiltCard – Interactive 3D tilt with glow                          */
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
  const scale = useSpring(1, { stiffness: 350, damping: 18 });
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowBg = useTransform(
    [glowX, glowY],
    ([x, y]) => `radial-gradient(280px circle at ${x}% ${y}%, rgba(214,72,47,0.14), transparent 70%)`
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
    scale.set(1.015);
  }

  function handleLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    scale.set(1);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={reduced ? undefined : { rotateX, rotateY, scale, transformPerspective: 1000 }}
      className={`relative ${className}`}
    >
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-200"
          style={{ background: glowBg }}
        />
      )}
      <div className="relative">{children}</div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Motion variants — staggered card entrance                         */
/* ------------------------------------------------------------------ */
const cardContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const cardItem = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as Easing,
    },
  },
};

/* ------------------------------------------------------------------ */
/*  Main Login Component                                              */
/* ------------------------------------------------------------------ */
export default function LoginPage() {
  const router = useRouter();
  const reduced = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [navSolid, setNavSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) router.push('/dashboard');
    };
    checkUser();
  }, [router]);

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: 'select_account' },
      },
    });
  };

  const signInWithApple = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  return (
    <div className="min-h-screen text-[#F5F1EC] overflow-hidden font-body relative">
      {/* ---- BACKGROUND PHOTOGRAPH — slow ambient zoom ---- */}
      <motion.div
        className="fixed inset-0 bg-cover bg-center z-[-1]"
        style={{ backgroundImage: "url('/templates/bg.jpg')" }}
        initial={reduced ? undefined : { scale: 1 }}
        animate={reduced ? undefined : { scale: 1.06 }}
        transition={reduced ? undefined : { duration: 26, ease: 'easeOut' }}
      />

      <ParticleCanvas />

      {/* Ambient darkening */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#0F0D0C]/55" />
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-70"
        style={{ background: 'radial-gradient(60% 55% at 50% 42%, transparent 0%, rgba(15,13,12,0.55) 55%, rgba(15,13,12,0.92) 100%)' }}
      />

      {/* Glowing ember + gold orbs */}
      <div className="fixed inset-0 pointer-events-none z-[1]">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[28rem] md:h-[28rem]">
          <div
            className="w-full h-full rounded-full bg-[#D6482F] blur-3xl opacity-20"
            style={reduced ? { opacity: 0.15 } : { animation: 'breathe 6s ease-in-out infinite' }}
          />
          <div
            className="absolute inset-0 rounded-full bg-[#C9A24B] blur-3xl opacity-10"
            style={reduced ? { opacity: 0.08 } : { animation: 'breathe 8s ease-in-out infinite 0.5s' }}
          />
        </div>
      </div>

      {/* -------------------------------------------------------------- */}
      /*  UPGRADED NAVBAR — matches signup page                         */
      /* -------------------------------------------------------------- */
      <motion.nav
        initial={reduced ? undefined : { y: -24, opacity: 0 }}
        animate={reduced ? undefined : { y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          navSolid
            ? 'bg-[#0F0D0C]/92 backdrop-blur-2xl py-2.5 shadow-[0_1px_0_rgba(201,162,75,0.06)_inset]'
            : 'bg-[#0F0D0C]/70 backdrop-blur-2xl py-4'
        }`}
      >
        {/* Gold hairline — breathing */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A24B]/60 to-transparent"
          style={reduced ? undefined : { animation: 'hairline-breathe 4s ease-in-out infinite' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          {/* --- LOGO --- */}
          <Link href="/" className="flex items-center gap-3 group">
            <span className="flex items-end gap-[3px] h-7" aria-hidden="true">
              <span
                className="w-px h-3 bg-[#C9A24B]/50 group-hover:h-5 transition-all duration-500 ease-out"
                style={reduced ? undefined : { animation: 'flicker 3.2s ease-in-out infinite' }}
              />
              <span
                className="w-px h-6 bg-[#C9A24B] group-hover:h-7 transition-all duration-500 ease-out"
                style={reduced ? undefined : { animation: 'flicker 2.6s ease-in-out infinite 0.3s' }}
              />
              <span
                className="w-px h-4 bg-[#C9A24B]/60 group-hover:h-6 transition-all duration-500 ease-out delay-75"
                style={reduced ? undefined : { animation: 'flicker 3.8s ease-in-out infinite 0.6s' }}
              />
              <span
                className="w-px h-2 bg-[#C9A24B]/30 group-hover:h-3 transition-all duration-500 ease-out delay-100"
                style={reduced ? undefined : { animation: 'flicker 2.9s ease-in-out infinite 0.15s' }}
              />
            </span>

            <span className="flex flex-col leading-none">
              <span className="text-2xl font-semibold tracking-tight text-white font-display group-hover:text-[#D6482F] transition-colors duration-300">
                Ember
              </span>
              <span className="font-ticket text-[10px] tracking-[0.22em] uppercase text-[#C9A24B]/70 hidden sm:inline mt-0.5 group-hover:text-[#C9A24B]/90 transition-colors duration-300">
                Ignite your menu
              </span>
            </span>
          </Link>

<Link
  href="/signup"
  className="group relative inline-block text-sm font-medium tracking-wide text-[#F5F1EC]/80 hover:text-white transition-colors duration-500"
>
  Create account
  

  
  {/* Gold underline — always visible */}
  <span className="absolute -bottom-1 left-0 w-full h-[1px] bg-[#C9A24B]/40 group-hover:bg-[#C9A24B] transition-colors duration-1000" />
  
  {/* Underline grow animation */}
  <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#C9A24B] group-hover:w-full transition-all duration-500 ease-out" />
</Link>
        </div>
      </motion.nav>

      {/* -------------------------------------------------------------- */}
      /*  Main content                                                   */
      /* -------------------------------------------------------------- */
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <TiltCard strength={8} className="cursor-default">
            <motion.div
              variants={cardContainer}
              initial="hidden"
              animate={isVisible ? 'visible' : 'hidden'}
              className="relative bg-[#161210]/92 backdrop-blur-md border border-[#2E2521] rounded-2xl p-8 md:p-10 shadow-luxury-lg overflow-hidden"
            >
              {/* Live scan line */}
              {!reduced && (
                <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden">
                  <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#D6482F] to-transparent motion-safe:animate-[scan-x_3s_ease-in-out_infinite]" />
                </div>
              )}

              {/* Corner ticket stub */}
              <motion.span
                variants={cardItem}
                className="absolute -top-px -right-px font-ticket text-[9px] uppercase tracking-[0.15em] font-bold text-[#0F0D0C] bg-[#C9A24B] rounded-bl-lg px-3 py-1"
              >
                Guest Access
              </motion.span>

              <div className="text-center mb-8">
                <motion.span
                  variants={cardItem}
                  className="inline-block font-ticket text-[10px] tracking-[0.22em] uppercase text-[#C9A24B] border border-[#C9A24B]/30 rounded-full px-3 py-1 mb-5"
                >
                  Table No. 01 · Ember
                </motion.span>

                <motion.div variants={cardItem} className="relative inline-flex mb-4">
                  <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#D6482F]/10 text-[#D6482F] z-10">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div className="absolute inset-0 rounded-full border border-[#D6482F]/30 motion-safe:animate-pulse" />
                </motion.div>

                <motion.h1 variants={cardItem} className="text-3xl md:text-4xl font-semibold font-display text-white tracking-tight">
                  Welcome back
                </motion.h1>
                <motion.p variants={cardItem} className="text-[#A79A8D] text-sm mt-2 leading-relaxed">
                  Sign in to manage tonight&apos;s menu.
                </motion.p>
              </div>

              {/* OAuth Buttons */}
              <motion.div variants={cardItem} className="space-y-3">
                <motion.button
                  onClick={signInWithGoogle}
                  whileHover={reduced ? undefined : { scale: 1.015 }}
                  whileTap={reduced ? undefined : { scale: 0.98 }}
                  className="oauth-btn w-full flex items-center justify-center gap-3 bg-[#0F0D0C] hover:bg-[#1C1714] text-white font-medium py-3 rounded-xl border border-[#2E2521] hover:border-[#D6482F] transition-all duration-300"
                >
                  <span className="sheen" aria-hidden="true" />
                  <svg className="w-5 h-5 relative" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#4285F4" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span className="relative">Continue with Google</span>
                </motion.button>

                <motion.button
                  onClick={signInWithApple}
                  whileHover={reduced ? undefined : { scale: 1.015 }}
                  whileTap={reduced ? undefined : { scale: 0.98 }}
                  className="oauth-btn w-full flex items-center justify-center gap-3 bg-[#0F0D0C] hover:bg-[#1C1714] text-white font-medium py-3 rounded-xl border border-[#2E2521] hover:border-[#D6482F] transition-all duration-300"
                >
                  <span className="sheen" aria-hidden="true" />
                  <svg className="w-5 h-5 relative" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.221-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-1.819-.091-3.35 1.105-4.612 1.105zM15.293 3.102c.779-.936 1.299-2.235 1.156-3.52-1.118.052-2.47.74-3.273 1.676-.715.832-1.352 2.104-1.169 3.338 1.235.104 2.494-.715 3.286-1.494z"/>
                  </svg>
                  <span className="relative">Continue with Apple</span>
                </motion.button>
              </motion.div>

              {/* Footer */}
              <motion.div variants={cardItem} className="mt-8 pt-6 text-center border-t border-[#2E2521]/40">
                <p className="text-sm text-[#A79A8D]">
                  Don&apos;t have an account?{' '}
                  <Link
                    href="/signup"
                    className="text-[#C9A24B] hover:text-[#C9A24B]/80 transition font-medium hover:underline underline-offset-2"
                  >
                    Sign Up
                  </Link>
                </p>
              </motion.div>

              <motion.div variants={cardItem} className="mt-4 flex items-center justify-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[#C9A24B]/50" />
                <span className="font-ticket text-[10px] uppercase tracking-[0.2em] text-[#A79A8D]">
                  Secure · Privacy first
                </span>
                <span className="w-1 h-1 rounded-full bg-[#C9A24B]/50" />
              </motion.div>
            </motion.div>
          </TiltCard>
        </motion.div>
      </div>

      {/* Global styles */}
      <style jsx global>{`
        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.15); opacity: 0.35; }
        }
        @keyframes hairline-breathe {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes flicker {
          0%, 100% { opacity: 1; }
          45% { opacity: 0.65; }
          55% { opacity: 0.85; }
        }
        @keyframes scan-x {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(320%); }
        }
        .oauth-btn {
          position: relative;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .oauth-btn .sheen {
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.08) 50%, transparent 65%);
          transform: translateX(-120%);
          transition: transform 0.6s ease;
          pointer-events: none;
        }
        .oauth-btn:hover .sheen {
          transform: translateX(120%);
        }
        .oauth-btn:hover {
          box-shadow: 0 10px 24px -8px rgba(214, 72, 47, 0.35);
        }
        .oauth-btn:focus-visible {
          outline: 2px solid #C9A24B;
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .oauth-btn .sheen { display: none; }
        }
      `}</style>
    </div>
  );
}