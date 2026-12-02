import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runUserFetch } from './fetch-github-user.ts';

const directories: string[] = [];
const now = new Date('2026-02-15T12:00:00Z');
function setup() {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const directory = mkdtempSync(join(tmpdir(), 'github-user-'));
  directories.push(directory);
  return { token: 't', outPath: join(directory, 'github-user.json'), now };
}
function client(total = 10, years = [2024, 2026]) {
  return {
    contributionYears: async () => years,
    publicCommitMonths: vi.fn(async (_login: string, year: number, through: Date) => Array.from(
      { length: year === through.getUTCFullYear() ? through.getUTCMonth() + 1 : 12 },
      (_, month) => ({ month: `${year}-${String(month + 1).padStart(2, '0')}`, total }),
    )),
  };
}
afterEach(() => {
  vi.restoreAllMocks();
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('runUserFetch', () => {
  it('covers the whole account history, including years absent from the contribution-year list', async () => {
    const options = setup();
    const api = client();
    const snapshot = await runUserFetch({ ...options, client: api });
    expect(api.publicCommitMonths.mock.calls.map((call) => call[1])).toEqual([2024, 2025, 2026]);
    expect(snapshot.months).toHaveLength(26);
    expect(JSON.parse(readFileSync(options.outPath, 'utf8'))).toEqual(snapshot);
  });

  it('does not discard earlier history when GitHub no longer lists an old contribution year', async () => {
    const options = setup();
    await runUserFetch({ ...options, client: client() });
    const api = client(10, [2026]);
    const snapshot = await runUserFetch({ ...options, client: api });
    expect(snapshot.months[0]!.month).toBe('2024-01');
    expect(api.publicCommitMonths).toHaveBeenCalledTimes(3);
  });

  it('keeps the previous file after an implausible drop or incomplete API response', async () => {
    const options = setup();
    await runUserFetch({ ...options, client: client() });
    const previous = readFileSync(options.outPath, 'utf8');
    await expect(runUserFetch({ ...options, client: client(0) })).rejects.toThrow(/^implausible:/);
    const incomplete = client();
    incomplete.publicCommitMonths.mockImplementation(async () => []);
    await expect(runUserFetch({ ...options, client: incomplete })).rejects.toThrow('Incomplete GitHub commit history');
    expect(readFileSync(options.outPath, 'utf8')).toBe(previous);
  });

  it('keeps the previous file when a later year fails after earlier requests succeeded', async () => {
    const options = setup();
    await runUserFetch({ ...options, client: client() });
    const previous = readFileSync(options.outPath, 'utf8');
    const api = client();
    api.publicCommitMonths
      .mockResolvedValueOnce(Array.from({ length: 12 }, (_, month) => ({ month: `2024-${String(month + 1).padStart(2, '0')}`, total: 10 })))
      .mockRejectedValueOnce(new Error('GitHub offline'));
    await expect(runUserFetch({ ...options, client: api })).rejects.toThrow('GitHub offline');
    expect(readFileSync(options.outPath, 'utf8')).toBe(previous);
  });
});
