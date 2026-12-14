import React, { useEffect, useRef, useState } from 'react';

interface HackerTextProps {
  text: string;
  className?: string;
  scrambleOnMount?: boolean;
  scrambleOnHover?: boolean;
  durationMs?: number;
}

const GLYPHS = '01#/$*<>[]{}';

export function HackerText({
  text,
  className = '',
  scrambleOnMount = true,
  scrambleOnHover = true,
  durationMs = 340,
}: HackerTextProps) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const runScramble = () => {
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setDisplay(text);
        return;
      }
    }

    if (timerRef.current) {
      window.clearInterval(timerRef.current);
    }

    const totalFrames = 10;
    const frameInterval = Math.max(24, Math.floor(durationMs / totalFrames));
    let frame = 0;

    timerRef.current = window.setInterval(() => {
      frame += 1;
      const lockedCount = Math.floor((frame / totalFrames) * text.length);

      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < lockedCount) return char;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');

      setDisplay(next);

      if (frame >= totalFrames) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setDisplay(text);
      }
    }, frameInterval);
  };

  useEffect(() => {
    if (scrambleOnMount) {
      runScramble();
    } else {
      setDisplay(text);
    }
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span
      className={className}
      onMouseEnter={scrambleOnHover ? runScramble : undefined}
    >
      {display}
    </span>
  );
}
