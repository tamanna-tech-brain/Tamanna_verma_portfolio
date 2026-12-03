import { motion, useReducedMotion } from 'framer-motion';
import { Award, Eye } from 'lucide-react';
import { SectionHeader, SectionReveal } from './SectionReveal';

export function Certificates({ certificates, onSelectCertificate }) {
  const prefersReduced = useReducedMotion();

  return (
    <SectionReveal
      id="certificates"
      ariaLabelledBy="certificates-heading"
      className="border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="certificates-heading"
          eyebrow="05 / Credentials"
          title="Certificates & Courses"
          subtitle="Verified training across AI, data analytics, and programming. Click any credential to inspect or navigate with arrow keys."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert, index) => (
            <motion.button
              key={cert.id}
              type="button"
              onClick={() => onSelectCertificate(index)}
              whileHover={prefersReduced ? undefined : { y: -3 }}
              transition={{ duration: 0.18 }}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-colors hover:border-emerald-500/45 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                    <Award className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {cert.badge ? (
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      {cert.badge}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3.5 text-base font-bold leading-snug text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                  {cert.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {cert.issuer}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs dark:border-slate-800">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {cert.date === 'TODO' ? 'Date: TODO' : cert.date}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  View
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
