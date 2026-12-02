import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadUserCommits } from './githubUser';
import { loadLiveUserCommits, resetLiveUserCommits } from './githubUserLive';
import { userCommitRows } from './githubUserRows';
import { emptyUserCommits, userCommitsSchema, type UserCommits } from './githubUserSchema';
import { userCommitsOption } from './chartOptions';

const snapshot: UserCommits = {
  fetchedAt: '2026-02-15T12:00:00Z', login: 'matthiaskoenig',
  months: [{ month: '2025-12', total: 5 }, { month: '2026-01', total: 0 }, { month: '2026-02', total: 1200 }],
};
beforeEach(() => resetLiveUserCommits());
afterEach(() => vi.restoreAllMocks());

describe('account commit schema and rows', () => {
  it('rejects wrong accounts, unexpected keys, negative counts, and incomplete histories', () => {
    expect(userCommitsSchema.safeParse({ ...snapshot, login: 'someone-else' }).success).toBe(false);
    expect(userCommitsSchema.safeParse({ ...snapshot, extra: true }).success).toBe(false);
    expect(userCommitsSchema.safeParse({ ...snapshot, months: [{ month: '2026-02', total: -1 }] }).success).toBe(false);
    expect(userCommitsSchema.safeParse({ ...snapshot, months: [snapshot.months[0], snapshot.months[2]] }).success).toBe(false);
    expect(userCommitsSchema.safeParse({ ...snapshot, months: snapshot.months.slice(0, 2) }).success).toBe(false);
  });

  it('sums years without dropping known zero months or mixing adjacent years', () => {
    expect(userCommitRows(snapshot.months, 'year')).toEqual([{ period: '2025', total: 5 }, { period: '2026', total: 1200 }]);
    expect(userCommitRows(snapshot.months, 'month')).toEqual([
      { period: '2025-12', total: 5 }, { period: '2026-01', total: 0 }, { period: '2026-02', total: 1200 },
    ]);
    expect(userCommitRows([], 'year')).toEqual([]);
  });

  it('uses CSP-safe tooltips, localized dates and counts, and no fabricated zero series', () => {
    const option = userCommitsOption(userCommitRows(snapshot.months, 'month'), { one: '{count} Commit', other: '{count} Commits' }, 'de');
    expect(option.tooltip.renderMode).toBe('richText');
    expect(option.tooltip.formatter([{ name: '2026-02', value: 1200 }])).toContain('1.200 Commits');
    expect(option.xAxis.axisLabel.formatter('2026-02')).toMatch(/Feb.*2026/);
    expect(option.yAxis.axisLabel.formatter(1200)).toBe('1.200');
    expect(userCommitsOption([], { one: '{count} commit', other: '{count} commits' }).series).toEqual([]);
  });
});

describe('account commit snapshot readers', () => {
  it('reads valid history at build time and shares one browser request', async () => {
    const fetchImpl = vi.fn(async () => Response.json(snapshot)) as typeof fetch;
    expect(await loadUserCommits(fetchImpl)).toEqual(snapshot);
    const [a, b] = await Promise.all([loadLiveUserCommits(fetchImpl), loadLiveUserCommits(fetchImpl)]);
    expect(a).toEqual(snapshot);
    expect(a).toBe(b);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('keeps an unavailable history empty and rejects a different account during refresh', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await loadUserCommits(async () => new Response(null, { status: 404 }))).toEqual(emptyUserCommits());
    expect(await loadLiveUserCommits(async () => Response.json({ ...snapshot, login: 'someone-else' }))).toBeNull();
  });
});
