/** Public account-wide commit history, independent of the software repository snapshot. */
import { z } from './zod.ts';

export const GITHUB_USER = 'matthiaskoenig';
export const USER_COMMITS_URL = `https://raw.githubusercontent.com/${GITHUB_USER}/livermetabolism-site/github-data/github-user.json`;

export const userCommitMonthSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  total: z.number().int().nonnegative(),
}).strict();

export const userCommitsSchema = z.object({
  fetchedAt: z.iso.datetime(),
  login: z.literal(GITHUB_USER),
  months: z.array(userCommitMonthSchema),
}).strict().superRefine(({ months, fetchedAt }, context) => {
  for (let i = 1; i < months.length; i++) {
    const previous = new Date(`${months[i - 1]!.month}-01T00:00:00Z`);
    if (Number.isNaN(previous.getTime())) continue;
    previous.setUTCMonth(previous.getUTCMonth() + 1);
    if (months[i]!.month !== previous.toISOString().slice(0, 7)) {
      context.addIssue({ code: 'custom', message: 'Commit months must be consecutive and ordered', path: ['months', i, 'month'] });
    }
  }
  if (months.length && months.at(-1)!.month !== fetchedAt.slice(0, 7)) {
    context.addIssue({ code: 'custom', message: 'Commit history must end in the snapshot month', path: ['months'] });
  }
});

export type UserCommitMonth = z.output<typeof userCommitMonthSchema>;
export type UserCommits = z.output<typeof userCommitsSchema>;

export function emptyUserCommits(): UserCommits {
  return { fetchedAt: new Date(0).toISOString(), login: GITHUB_USER, months: [] };
}
