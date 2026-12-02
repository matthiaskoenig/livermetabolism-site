import { emptyUserCommits, userCommitsSchema, USER_COMMITS_URL, type UserCommits } from './githubUserSchema';

/** An unavailable or malformed history must never fail the site build. */
export async function loadUserCommits(fetchImpl: typeof fetch = globalThis.fetch, url = USER_COMMITS_URL): Promise<UserCommits> {
  try {
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return userCommitsSchema.parse(await response.json());
  } catch (error) {
    console.warn(`[github-user] no commit history: ${error instanceof Error ? error.message : String(error)}`);
    return emptyUserCommits();
  }
}
