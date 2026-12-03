const GITHUB_GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';
const DEFAULT_USERNAME = 'tamanna-tech-brain';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const memoryCache = {
  data: null,
  expiresAt: 0,
  username: '',
};

const GITHUB_ACTIVITY_QUERY = `
  query PortfolioGitHubActivity($login: String!) {
    user(login: $login) {
      login
      name
      url
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
      pinnedItems(first: 3, types: REPOSITORY) {
        nodes {
          ... on Repository {
            id
            name
            description
            url
            stargazerCount
            pushedAt
            primaryLanguage {
              name
              color
            }
          }
        }
      }
      repositories(
        first: 6
        privacy: PUBLIC
        ownerAffiliations: OWNER
        isFork: false
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        nodes {
          id
          name
          description
          url
          stargazerCount
          pushedAt
          primaryLanguage {
            name
            color
          }
        }
      }
    }
  }
`;

function sendJson(res, statusCode, payload, cacheControl) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (cacheControl) {
    res.setHeader('Cache-Control', cacheControl);
  }
  res.end(JSON.stringify(payload));
}

function buildTopRepos(pinnedNodes = [], repoNodes = []) {
  const seen = new Set();
  const merged = [];

  for (const repo of [...pinnedNodes, ...repoNodes]) {
    if (!repo || !repo.name || seen.has(repo.name)) continue;
    seen.add(repo.name);
    merged.push({
      id: repo.id || repo.name,
      name: repo.name,
      description: repo.description || null,
      url: repo.url,
      stars: Number(repo.stargazerCount || 0),
      pushedAt: repo.pushedAt || null,
      language: repo.primaryLanguage
        ? {
            name: repo.primaryLanguage.name,
            color: repo.primaryLanguage.color || '#10b981',
          }
        : null,
    });
    if (merged.length === 3) break;
  }

  return merged;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' }, 'no-store');
  }

  const rawUsername = process.env.GITHUB_USERNAME || DEFAULT_USERNAME;
  const username = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(rawUsername)
    ? rawUsername
    : DEFAULT_USERNAME;
  const profileUrl = `https://github.com/${username}`;
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return sendJson(
      res,
      200,
      {
        available: false,
        username,
        profileUrl,
        reason: 'GITHUB_TOKEN is not configured.',
      },
      'public, max-age=60, s-maxage=60'
    );
  }

  const now = Date.now();
  if (
    memoryCache.data &&
    memoryCache.username === username &&
    now < memoryCache.expiresAt
  ) {
    return sendJson(
      res,
      200,
      memoryCache.data,
      'public, s-maxage=3600, stale-while-revalidate=600'
    );
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'tamanna-verma-portfolio',
      },
      body: JSON.stringify({
        query: GITHUB_ACTIVITY_QUERY,
        variables: { login: username },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return sendJson(
        res,
        200,
        {
          available: false,
          username,
          profileUrl,
          reason: `GitHub API returned status ${response.status}.`,
        },
        'public, max-age=120, s-maxage=120'
      );
    }

    const result = await response.json();
    const user = result?.data?.user;

    if (!user || result?.errors?.length) {
      return sendJson(
        res,
        200,
        {
          available: false,
          username,
          profileUrl,
          reason: 'Unable to retrieve GitHub contribution data.',
        },
        'public, max-age=120, s-maxage=120'
      );
    }

    const calendar = user.contributionsCollection?.contributionCalendar;
    const payload = {
      available: true,
      username: user.login || username,
      name: user.name || username,
      profileUrl: user.url || profileUrl,
      totalContributions: Number(calendar?.totalContributions || 0),
      weeks: Array.isArray(calendar?.weeks) ? calendar.weeks : [],
      repos: buildTopRepos(user.pinnedItems?.nodes, user.repositories?.nodes),
      fetchedAt: new Date().toISOString(),
    };

    memoryCache.data = payload;
    memoryCache.username = username;
    memoryCache.expiresAt = now + CACHE_TTL_MS;

    return sendJson(
      res,
      200,
      payload,
      'public, s-maxage=3600, stale-while-revalidate=600'
    );
  } catch {
    return sendJson(
      res,
      200,
      {
        available: false,
        username,
        profileUrl,
        reason: 'GitHub activity request timed out or failed.',
      },
      'public, max-age=60, s-maxage=60'
    );
  }
}
