import { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Mail,
  Send,
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { useToast } from '../hooks/useToast';
import {
  buildEmailAddress,
  formatObfuscatedDisplay,
  isEmailTodo,
} from '../utils/email';
import { SectionHeader, SectionReveal } from './SectionReveal';

export function Contact({ profile }) {
  const { showToast } = useToast();
  const emailConfig = profile.contact.email;
  const emailTodo = isEmailTodo(emailConfig);

  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    senderEmail: '',
    topic: 'Internship Opportunity',
    message: '',
  });

  const handleCopyEmail = async () => {
    if (emailTodo) {
      showToast({
        title: 'Email address is TODO',
        description:
          'Update email.userParts and email.domainParts in src/data/profile.json.',
        type: 'warning',
      });
      return;
    }

    const address = buildEmailAddress(emailConfig);
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      showToast({
        title: 'Email copied to clipboard',
        description: address,
        type: 'success',
      });
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast({
        title: 'Clipboard access blocked',
        description: 'Reveal and copy the email manually.',
        type: 'error',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedMessage) {
      showToast({
        title: 'Please fill out your name and message',
        type: 'warning',
      });
      return;
    }

    const formattedBody = [
      `Hi Tamanna,`,
      ``,
      trimmedMessage,
      ``,
      `— ${trimmedName}${formData.senderEmail ? ` (${formData.senderEmail.trim()})` : ''}`,
    ].join('\n');

    if (emailTodo) {
      try {
        await navigator.clipboard.writeText(formattedBody);
        showToast({
          title: 'Message copied to clipboard (Email TODO)',
          description:
            'Contact email is currently marked TODO in src/data/profile.json. Your draft has been copied.',
          type: 'info',
        });
      } catch {
        showToast({
          title: 'Contact email is marked TODO',
          description:
            'Configure your email in src/data/profile.json to activate mailto delivery.',
          type: 'warning',
        });
      }
      return;
    }

    const address = buildEmailAddress(emailConfig);
    const subject = encodeURIComponent(
      `[Portfolio] ${formData.topic} — ${trimmedName}`
    );
    const body = encodeURIComponent(formattedBody);
    window.location.href = `mailto:${address}?subject=${subject}&body=${body}`;

    showToast({
      title: 'Email draft opened',
      description: 'Your default mail client was launched with your message.',
      type: 'success',
    });
  };

  const userPart = (emailConfig.userParts || []).join('');
  const domainMain = (emailConfig.domainParts || []).slice(0, -1).join('.');
  const domainTld = (emailConfig.domainParts || []).slice(-1)[0] || 'com';

  return (
    <SectionReveal id="contact" ariaLabelledBy="contact-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="contact-heading"
          eyebrow="07 / Contact"
          title={profile.contact.heading}
          subtitle={profile.contact.subtitle}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 dark:text-white">
                <Mail className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Direct Email (DOM-Obfuscated)
              </div>

              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200">
                {revealed && !emailTodo ? (
                  <span>
                    {userPart}
                    <span className="hidden" aria-hidden="true">
                      ignore-bot
                    </span>
                    {'\u0040'}
                    {domainMain}.{domainTld}
                  </span>
                ) : (
                  <span>
                    {formatObfuscatedDisplay(emailConfig)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {!emailTodo ? (
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {revealed ? 'Mask' : 'Reveal'}
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied ? 'Copied' : 'Copy Email'}
                </button>
              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {profile.contact.note}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
              <p className="font-mono text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Profiles
              </p>
              <div className="mt-3 space-y-2.5">
                <a
                  href={profile.socials.github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-200 dark:hover:text-emerald-300"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <GitHubIcon className="h-4 w-4" />
                    GitHub
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    @{profile.socials.github.username}
                  </span>
                </a>

                <a
                  href={profile.socials.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-200 dark:hover:text-emerald-300"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LinkedInIcon className="h-4 w-4" />
                    LinkedIn
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Connect
                  </span>
                </a>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Hiring Manager / Recruiter"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={formData.senderEmail}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      senderEmail: e.target.value,
                    }))
                  }
                  placeholder="you@company.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="contact-topic"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Role / Topic
              </label>
              <select
                id="contact-topic"
                value={formData.topic}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, topic: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-white"
              >
                <option value="Internship Opportunity">Internship Opportunity</option>
                <option value="Software Engineer Role">Software Engineer Role</option>
                <option value="Backend Developer Role">Backend Developer Role</option>
                <option value="AI/ML Intern Role">AI/ML Intern Role</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>

            <div className="mt-4">
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={formData.message}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Share role details, interview timelines, or project questions..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Uses your email client (<code className="font-mono">mailto:</code> fallback, no backend storage).
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Send Message
              </button>
            </div>
          </form>
        </div>
      </div>
    </SectionReveal>
  );
}
