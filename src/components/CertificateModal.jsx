import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useToast } from '../hooks/useToast';

export function CertificateModal({
  certificates,
  activeIndex,
  onClose,
  onPrev,
  onNext,
}) {
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();
  const isOpen = activeIndex !== null && activeIndex >= 0;
  const cert = isOpen ? certificates[activeIndex] : null;

  const modalRef = useFocusTrap({
    isOpen,
    onClose,
    onPrev,
    onNext,
  });

  const hasImage = Boolean(cert?.image && cert.image !== 'TODO');
  const isPdf = hasImage && cert.image.toLowerCase().endsWith('.pdf');
  const hasCredentialUrl = Boolean(
    cert?.credentialUrl && cert.credentialUrl !== 'TODO'
  );

  const handleTodoVerify = () => {
    showToast({
      title: 'Credential URL is TODO',
      description: `Add credentialUrl for "${cert?.title}" in src/data/certificates.json.`,
      type: 'info',
    });
  };

  return (
    <AnimatePresence>
      {cert ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
          />

          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            tabIndex={-1}
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }
            }
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0d131a]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {cert.issuer}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                    {cert.date === 'TODO' ? 'Date: TODO' : cert.date}
                  </span>
                  {cert.badge ? (
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      {cert.badge}
                    </span>
                  ) : null}
                </div>
                <h2
                  id="cert-modal-title"
                  className="mt-1 text-lg font-bold text-slate-900 sm:text-xl dark:text-white"
                >
                  {cert.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate viewer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-emerald-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50 p-5 sm:p-6 dark:bg-slate-950/60">
              {hasImage ? (
                isPdf ? (
                  <iframe
                    src={cert.image}
                    title={`${cert.title} PDF preview`}
                    className="h-[55vh] w-full rounded-xl border border-slate-200 bg-white dark:border-slate-800"
                  />
                ) : (
                  <img
                    src={cert.image}
                    alt={`${cert.title} certificate from ${cert.issuer}`}
                    width="960"
                    height="680"
                    className="mx-auto max-h-[58vh] w-auto rounded-xl border border-slate-200 object-contain shadow-sm dark:border-slate-800"
                  />
                )
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900/70">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                    {cert.badge ? (
                      <Award className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <FileText className="h-6 w-6" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {cert.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {cert.issuer}
                    {cert.date && cert.date !== 'TODO' ? ` · ${cert.date}` : ''}
                  </p>
                  <p className="mt-4 max-w-md rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 font-mono text-xs text-amber-800 dark:text-amber-300">
                    TODO: Add certificate image or PDF path in src/data/certificates.json
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous certificate"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next certificate"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="hidden font-mono text-[11px] text-slate-500 sm:inline dark:text-slate-400">
                  {activeIndex + 1} / {certificates.length} · Arrow keys supported
                </span>
              </div>

              {hasCredentialUrl ? (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  Verify credential
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleTodoVerify}
                  className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  Verify credential (TODO)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
