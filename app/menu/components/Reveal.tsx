// app/menu/[slug]/components/Reveal.tsx
"use client";

import { useEffect, useRef, useState } from "react";

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Don't animate when the user prefers reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    // Small screens benefit much more from avoiding animation/compositing.
    if (window.innerWidth < 768) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      {
        threshold: 0.01,
        rootMargin: "100px 0px",
      },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`menu-reveal ${className}`}
      style={
        {
          "--reveal-delay": `${delay}ms`,
          opacity: visible ? 1 : 0,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}