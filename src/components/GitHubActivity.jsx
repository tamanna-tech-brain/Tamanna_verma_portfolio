import { useEffect, useState } from 'react';
import { ExternalLink, GitBranch, Star } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { SectionHeader, SectionReveal } from './SectionReveal';

const LEVEL_COLORS = {
  NONE: 'bg-slate-200/80 dark:bg-slate-800/90',
  FIRST_QUARTILE: 'bg-emerald-200 dark:bg-emerald-950',
  SECOND_QUARTILE: 'bg-emerald-400 dark:bg-emerald-800',
  THIRD_QUARTILE: 'bg-emerald-500 dark:bg-emerald-600',
  FOURTH_QUARTILE: 'bg-emerald-700 dark:bg-emerald-400',
};

function formatPushDate(isoString) {
  if (!isoString) return null;
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return null;
  }
}

export function GitHubActivity({ profile }) {
  const githubProfile = profile.socials.github;
  const [state, setState] = useState({
    loading: true,
    data: null,
  });

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadGitHub() {
      try {
        const res = await fetch('/api/github', { signal: controller.signal });
        if (!res.ok) {
          if (active) setState({ loading: false, data: { available: false } });
          return;
        }
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          if (active) setState({ loading: false, data: { available: false } });
          return;
        }
        const json = await res.json();
        if (active) {
          setState({ loading: false, data: json });
        }
      } catch {
        if (active) {
          setState({ loading: false, data: { available: false } });
        }
      }
    }

    loadGitHub();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const isLive = Boolean(state.data?.available);
  const weeks = state.data?.weeks || [];
  const repos = state.data?.repos || [];

  return (
    <SectionReveal
      id="github"
      ariaLabelledBy="github-heading"
      className="border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            id="github-heading"
            eyebrow="04 / Open Source Activity"
            title="GitHub Activity"
            subtitle={`Contribution cadence and top repositories for @${githubProfile.username}.`}
          />

          <a
            href={githubProfile.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-8 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 sm:mb-10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-emerald-300"
          >
            <GitHubIcon className="h-4 w-4" />
            View GitHub Profile
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {state.loading ? (
          <div
            aria-busy="true"
            aria-label="Loading GitHub contribution activity"
            className="min-h-[240px] animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-5 h-28 w-full rounded-xl bg-slate-100 dark:bg-slate-800/70" />
          </div>
        ) : isLive ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  <span className="font-mono text-lg text-emerald-700 dark:text-emerald-400">
                    {state.data.totalContributions.toLocaleString()}
                  </span>{' '}
                  contributions in the last year
                </p>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Less</span>
                  <span className={`h-3 w-3 rounded-[3px] ${LEVEL_COLORS.NONE}`} />
                  <span className={`h-3 w-3 rounded-[3px] ${LEVEL_COLORS.FIRST_QUARTILE}`} />
                  <span className={`h-3 w-3 rounded-[3px] ${LEVEL_COLORS.SECOND_QUARTILE}`} />
                  <span className={`h-3 w-3 rounded-[3px] ${LEVEL_COLORS.THIRD_QUARTILE}`} />
                  <span className={`h-3 w-3 rounded-[3px] ${LEVEL_COLORS.FOURTH_QUARTILE}`} />
                  <span>More</span>
                </div>
              </div>

              <div className="overflow-x-auto pb-2">
                <div
                  role="img"
                  aria-label={`GitHub contribution heatmap showing ${state.data.totalContributions} contributions in the past year`}
                  className="inline-flex gap-1"
                >
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1">
                      {week.contributionDays.map((day) => {
                        const cellColor =
                          LEVEL_COLORS[day.contributionLevel] || LEVEL_COLORS.NONE;
                        return (
                          <span
                            key={day.date}
                            title={`${day.contributionCount} contribution${
                              day.contributionCount === 1 ? '' : 's'
                            } on ${day.date}`}
                            className={`h-3 w-3 rounded-[3px] ${cellColor}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Note: The graph reflects commits to the default branch made with the email linked to my GitHub account.
              </p>
            </div>

            {repos.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-3">
                {repos.map((repo) => {
                  const pushed = formatPushDate(repo.pushedAt);
                  return (
                    <a
                      key={repo.id}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-500/45 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                            <GitBranch className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            <span className="truncate">{repo.name}</span>
                          </h3>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-emerald-500" aria-hidden="true" />
                        </div>

                        {repo.description ? (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {repo.description}
                          </p>
                        ) : (
                          <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
                            Repository on GitHub
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                        <div className="flex items-center gap-3">
                          {repo.language ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: repo.language.color }}
                                aria-hidden="true"
                              />
                              {repo.language.name}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5" aria-hidden="true" />
                            {repo.stars}
                          </span>
                        </div>
                        {pushed ? (
                          <span className="font-mono text-[11px]">Updated {pushed}</span>
                        ) : null}
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  <GitHubIcon className="h-3.5 w-3.5" />
                  @{githubProfile.username}
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  Explore repositories &amp; commit history on GitHub
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Live GraphQL contribution metrics render automatically once{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                    GITHUB_TOKEN
                  </code>{' '}
                  is configured on Vercel. You can inspect all public repositories directly on GitHub.
                </p>
              </div>

              <a
                href={githubProfile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <GitHubIcon className="h-4 w-4" />
                Open GitHub Profile
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </SectionReveal>
  );
}
