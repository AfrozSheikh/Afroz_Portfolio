export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LiveStats {
  repos: number;
  contributions: number | null;
  heatmap: ContributionDay[] | null;
  leetcode: { all: number; easy: number; medium: number; hard: number };
}

const GITHUB_USER = 'AfrozSheikh';
const LEETCODE_USER = 'Afroz77';

/** Last known values — used whenever an API is unreachable. */
export const FALLBACK_STATS: LiveStats = {
  repos: 85,
  contributions: null,
  heatmap: null,
  leetcode: { all: 235, easy: 126, medium: 100, hard: 9 },
};

async function getJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getLiveStats(): Promise<LiveStats> {
  const [user, contrib, leet] = await Promise.all([
    getJson<{ public_repos?: number }>(`https://api.github.com/users/${GITHUB_USER}`, {
      headers: { Accept: 'application/vnd.github+json' },
    }),
    getJson<{ total?: { lastYear?: number }; contributions?: ContributionDay[] }>(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`
    ),
    getJson<{
      data?: { matchedUser?: { submitStatsGlobal?: { acSubmissionNum?: { difficulty: string; count: number }[] } } };
    }>('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
      body: JSON.stringify({
        query: `query{matchedUser(username:"${LEETCODE_USER}"){submitStatsGlobal{acSubmissionNum{difficulty count}}}}`,
      }),
    }),
  ]);

  const leetRows = leet?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  const pick = (d: string, fallback: number) => leetRows?.find((r) => r.difficulty === d)?.count ?? fallback;

  const days = contrib?.contributions?.length ? contrib.contributions : null;

  return {
    repos: user?.public_repos ?? FALLBACK_STATS.repos,
    contributions: contrib?.total?.lastYear ?? (days ? days.reduce((s, d) => s + d.count, 0) : null),
    heatmap: days
      ? days.map((d) => ({ date: d.date, count: d.count, level: Math.max(0, Math.min(4, d.level)) as ContributionDay['level'] }))
      : null,
    leetcode: {
      all: pick('All', FALLBACK_STATS.leetcode.all),
      easy: pick('Easy', FALLBACK_STATS.leetcode.easy),
      medium: pick('Medium', FALLBACK_STATS.leetcode.medium),
      hard: pick('Hard', FALLBACK_STATS.leetcode.hard),
    },
  };
}
