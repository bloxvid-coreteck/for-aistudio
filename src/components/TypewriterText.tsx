import React, { useEffect, useState } from 'react';

interface TypewriterTextProps {
  phrases?: string[];
  className?: string;
}

const DEFAULT_PHRASES = ['that work', 'with no key', 'for free', 'instantly'];

export function TypewriterText({
  phrases = DEFAULT_PHRASES,
  className = '',
}: TypewriterTextProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return;
    }

    const current = phrases[phraseIndex];
    let delay = deleting ? 42 : 78;

    if (!deleting && charCount === current.length) {
      delay = 2200;
    } else if (deleting && charCount === 0) {
      delay = 260;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === current.length) {
        setDeleting(true);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setPhraseIndex((idx) => (idx + 1) % phrases.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deleting, phraseIndex, phrases]);

  const activeText = phrases[phraseIndex].slice(0, charCount);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span>{activeText}</span>
      <span
        className="ml-1 inline-block h-[0.95em] w-[3px] rounded-xs bg-[#60A5FA] shadow-[0_0_12px_rgba(96,165,250,0.85)] animate-cursor-blink"
        aria-hidden="true"
      />
    </span>
  );
}
