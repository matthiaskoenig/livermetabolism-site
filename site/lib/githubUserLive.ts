import { createLiveSnapshot } from './liveSnapshot';
import { userCommitsSchema, USER_COMMITS_URL, type UserCommits } from './githubUserSchema';

const reader = createLiveSnapshot<UserCommits>(userCommitsSchema, USER_COMMITS_URL);
export const loadLiveUserCommits = reader.load;
export const resetLiveUserCommits = reader.reset;
