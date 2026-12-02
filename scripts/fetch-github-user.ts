/** Fetch public account-wide commit history without changing the software snapshot. */
import { GITHUB_USER, userCommitsSchema, type UserCommitMonth, type UserCommits } from '../site/lib/githubUserSchema.ts';
import { GitHubClient } from './lib/github-client.ts';
import { assertPlausible, readPrevious, sum, writeJsonAtomic } from './lib/snapshot.ts';

export async function runUserFetch(options: {
  token: string;
  outPath: string;
  now?: Date;
  client?: Pick<GitHubClient, 'contributionYears' | 'publicCommitMonths'>;
}): Promise<UserCommits> {
  const now = options.now ?? new Date();
  const client = options.client ?? new GitHubClient({ token: options.token });
  const previous = readPrevious(options.outPath, userCommitsSchema);
  const years = await client.contributionYears(GITHUB_USER);
  const currentYear = now.getUTCFullYear();
  const firstYear = Math.min(currentYear, ...years, ...(previous?.months.length ? [Number(previous.months[0]!.month.slice(0, 4))] : []));
  const months: UserCommitMonth[] = [];
  for (let year = firstYear; year <= currentYear; year++) {
    months.push(...await client.publicCommitMonths(GITHUB_USER, year, now));
  }
  const snapshot = userCommitsSchema.parse({ fetchedAt: now.toISOString(), login: GITHUB_USER, months });
  if (!snapshot.months.length || snapshot.months[0]!.month !== `${firstYear}-01`) throw new Error('Incomplete GitHub commit history');
  if (previous) {
    assertPlausible([
      { label: 'public GitHub commits', previous: sum(previous.months, (month) => month.total), next: sum(snapshot.months, (month) => month.total) },
    ]);
  }
  writeJsonAtomic(options.outPath, snapshot);
  console.log(`Wrote ${options.outPath}: ${GITHUB_USER}, ${months.length} months, ${sum(months, (month) => month.total)} public commits`);
  return snapshot;
}

if (import.meta.main) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.error('GITHUB_TOKEN is not set. A token with public GitHub read access is required.');
    process.exit(2);
  }
  runUserFetch({ token, outPath: process.argv[2] ?? './github-user.json' }).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
