import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  Download,
  MapPin,
  Mic,
  Sparkles,
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

export function Hero({
  profile,
  onDownloadResume,
  onOpenAssistant,
}) {
  const prefersReduced = useReducedMotion();
  const roles = useMemo(() => profile.rotatingRoles || [], [profile.rotatingRoles]);
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(roles[0]?.length || 0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced || roles.length === 0) return undefined;

    const currentRole = roles[roleIndex] || '';
    let delay = isDeleting ? 38 : 65;

    if (!isDeleting && typedLength === currentRole.length) {
      delay = 1900;
    } else if (isDeleting && typedLength === 0) {
      delay = 280;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && typedLength < currentRole.length) {
        setTypedLength((prev) => prev + 1);
      } else if (!isDeleting && typedLength === currentRole.length) {
        setIsDeleting(true);
      } else if (isDeleting && typedLength > 0) {
        setTypedLength((prev) => prev - 1);
      } else {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isDeleting, prefersReduced, roleIndex, roles, typedLength]);

  const activeRoleText = prefersReduced
    ? roles.join(' · ')
    : (roles[roleIndex] || '').slice(0, typedLength);

  const containerVariants = {
    hidden: { opacity: prefersReduced ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: prefersReduced
        ? { duration: 0 }
        : { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: prefersReduced ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-slate-200/80 pt-10 pb-14 sm:pt-16 sm:pb-20 dark:border-slate-800/80"
    >
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 -z-10 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 -z-10 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/12"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8"
      >
        <div className="lg:col-span-7">
          <motion.div variants={itemVariants} className="mb-5 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              {profile.statusBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              {profile.location}
            </span>
          </motion.div>

          <motion.h1
            id="hero-heading"
            variants={itemVariants}
            className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1] dark:text-white"
          >
            {profile.name}
          </motion.h1>

          <motion.div
            variants={itemVariants}
            className="mt-3 flex min-h-[2rem] items-center font-mono text-base font-semibold text-emerald-700 sm:text-lg dark:text-emerald-400"
          >
            <span className="sr-only">Target roles: {roles.join(', ')}</span>
            <span aria-hidden="true" className="mr-2 text-slate-400 dark:text-slate-500">
              &gt;
            </span>
            <span aria-hidden="true">{activeRoleText}</span>
            {!prefersReduced ? (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-emerald-500"
              />
            ) : null}
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300"
          >
            {profile.headline}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={scrollToProjects}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              View Projects
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onDownloadResume}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-500/60 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resume
            </button>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              Ask my assistant
            </button>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center gap-5 border-t border-slate-200/80 pt-5 text-sm dark:border-slate-800/80"
          >
            <a
              href={profile.socials.github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-slate-700 transition-colors hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>@{profile.socials.github.username}</span>
            </a>
            <a
              href={profile.socials.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-slate-700 transition-colors hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className="lg:col-span-5">
          <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-lg backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
              <img
                src={profile.photo.src}
                alt={profile.photo.alt}
                width="360"
                height="360"
                decoding="async"
                className="aspect-square w-full object-cover"
              />
              {profile.photo.isPlaceholder ? (
                <span className="absolute top-3 right-3 rounded-md border border-amber-400/40 bg-slate-950/85 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-300">
                  Photo TODO
                </span>
              ) : null}
            </div>

            <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/70">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  EDUCATION
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  LNCT Bhopal · {profile.education.expectedGraduation}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  DEGREE
                </span>
                <span className="text-right font-medium text-slate-800 dark:text-slate-200">
                  B.Tech AI &amp; Data Science
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2 dark:border-slate-800">
                <span className="inline-flex items-center gap-1 font-mono text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  HIGHLIGHT
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  NASSCOM Vibe Coding · 100% Gold
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
