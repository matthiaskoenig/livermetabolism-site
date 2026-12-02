import type { UserCommitMonth } from './githubUserSchema';

export type UserCommitMode = 'year' | 'month';
export interface UserCommitRow { period: string; total: number }

/** Every known month is retained, including months with no commits. */
export function userCommitRows(months: UserCommitMonth[], mode: UserCommitMode): UserCommitRow[] {
  const totals = new Map<string, number>();
  for (const { month, total } of months) {
    const period = mode === 'year' ? month.slice(0, 4) : month;
    totals.set(period, (totals.get(period) ?? 0) + total);
  }
  return [...totals].map(([period, total]) => ({ period, total }));
}
