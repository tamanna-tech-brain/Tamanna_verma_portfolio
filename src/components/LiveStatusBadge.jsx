import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Performs an on-view no-cors fetch ping to deployed URLs.
 * Shows "Live" or "Waking up (free tier, ~40s)" with a subtle pulse — never an error state.
 */
export function LiveStatusBadge({ url, status }) {
  const prefersReduced = useReducedMotion();
  const badgeRef = useRef(null);
  const isInProgress = !url || status === 'In Progress';
  const [pingResult, setPingResult] = useState('waking');
  const hasPingedRef = useRef(false);

  useEffect(() => {
    if (isInProgress) return undefined;

    const el = badgeRef.current;
    if (!el) return undefined;

    let activeController = null;
    let timeoutId = null;

    const runPing = async () => {
      if (hasPingedRef.current) return;
      hasPingedRef.current = true;

      activeController = new AbortController();
      timeoutId = window.setTimeout(() => {
        activeController?.abort();
      }, 4500);

      try {
        await fetch(url, {
          mode: 'no-cors',
          cache: 'no-store',
          signal: activeController.signal,
        });
        window.clearTimeout(timeoutId);
        setPingResult('live');
      } catch {
        // Keep subtle "Waking up" status on timeout/cold start; never show broken state
        setPingResult('waking');
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          runPing();
        }
      },
      { rootMargin: '80px' }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (timeoutId) window.clearTimeout(timeoutId);
      activeController?.abort();
    };
  }, [isInProgress, url]);

  const liveState = isInProgress ? 'in_progress' : pingResult;

  if (liveState === 'in_progress') {
    return (
      <span
        ref={badgeRef}
        className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 dark:text-sky-300"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" aria-hidden="true" />
        In Progress
      </span>
    );
  }

  if (liveState === 'live') {
    return (
      <span
        ref={badgeRef}
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300"
      >
        <span className="relative flex h-2 w-2" aria-hidden="true">
          {!prefersReduced ? (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          ) : null}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Live
      </span>
    );
  }

  return (
    <span
      ref={badgeRef}
      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {!prefersReduced ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
        ) : null}
        <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
      </span>
      Waking up (free tier, ~40s)
    </span>
  );
}
