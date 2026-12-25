import { expect, test } from '@playwright/test';

for (const locale of ['en', 'de']) {
  test(`account commits refresh and switch between yearly and monthly views (${locale})`, async ({ page }) => {
    await page.route('https://raw.githubusercontent.com/**/github-user.json', (route) => route.fulfill({ json: {
      fetchedAt: '2099-02-15T12:00:00Z', login: 'matthiaskoenig',
      months: [{ month: '2098-12', total: 3 }, { month: '2099-01', total: 0 }, { month: '2099-02', total: 7 }],
    } }));
    await page.goto(`${locale === 'de' ? 'de/' : ''}research/#github-user-commits`);
    const panel = page.locator('#github-user-commits');
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator('.github-user-total')).toContainText('10');
    await expect(panel.locator('canvas')).toHaveCount(1);
    const yearly = panel.getByRole('button', { name: locale === 'de' ? 'Jährlich' : 'Yearly', exact: true });
    const monthly = panel.getByRole('button', { name: locale === 'de' ? 'Monatlich' : 'Monthly', exact: true });
    await expect(yearly).toHaveAttribute('aria-pressed', 'true');
    await monthly.click();
    await expect(monthly).toHaveAttribute('aria-pressed', 'true');
    await expect(yearly).toHaveAttribute('aria-pressed', 'false');
    await yearly.click();
    await expect(yearly).toHaveAttribute('aria-pressed', 'true');
    // The per-repository overview and the release history remain separate charts.
    await expect(page.locator('#activity .github-chart')).toHaveCount(3);
  });
}
