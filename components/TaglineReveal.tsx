"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Large tagline where each word turns from muted to full color, one at a time,
 * as it crosses a line in the middle of the screen. One IntersectionObserver per word.
 */
export function TaglineReveal({ text }: { text: string }) {
  const words = text.split(" ");
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState<boolean[]>([]);

  useEffect(() => {
    setActive(new Array(words.length).fill(false));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(new Array(words.length).fill(true));
      return;
    }
    const observers = refs.current.map((el, i) => {
      if (!el) return null;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActive((prev) => {
              const next = [...prev];
              next[i] = true;
              return next;
            });
            observer.disconnect();
          }
        },
        // The trigger line sits 40% from the bottom of the screen
        { rootMargin: "0px 0px -40% 0px" }
      );
      observer.observe(el);
      return observer;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, [text, words.length]);

  return (
    <p className="max-w-[680px] heading-4 sm:heading-3 lg:heading-2 lg:leading-tight">
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ opacity: active[i] ? 1 : 0.3 }}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
