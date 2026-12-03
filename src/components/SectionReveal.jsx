import { motion, useReducedMotion } from 'framer-motion';

export function SectionReveal({
  id,
  ariaLabelledBy,
  className = '',
  children,
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.section
      id={id}
      aria-labelledby={ariaLabelledBy}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`scroll-mt-20 py-14 sm:py-20 ${className}`}
    >
      {children}
    </motion.section>
  );
}

export function SectionHeader({ id, eyebrow, title, subtitle }) {
  return (
    <div className="mb-8 max-w-2xl sm:mb-10">
      {eyebrow ? (
        <p className="mb-2 font-mono text-xs font-semibold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50"
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
