const { test, expect } = require('@playwright/test');
const { login } = require('./helpers');

test.describe('Fund Transfers', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('a[href*="transfer"]');
    await page.waitForURL(/transfer/);
  });

  test('transfer funds between accounts successfully', async ({ page }) => {
    const fromOptions = page.locator('select#fromAccountId option');
    const toOptions = page.locator('select#toAccountId option');

    await expect(fromOptions).not.toHaveCount(0);
    await expect(toOptions).not.toHaveCount(0);

    await page.fill('input#amount', '50.00');

    const fromValue = await fromOptions.first().getAttribute('value');
    const toValue = await toOptions.last().getAttribute('value');

    await page.selectOption('select#fromAccountId', fromValue);
    await page.selectOption('select#toAccountId', toValue);

    await page.click('input[value="Transfer"]');

    await expect(page.locator('#showResult h1')).toContainText('Transfer Complete');
    await expect(page.locator('#showResult')).toContainText('$50.00');
  });

  test('transfer with empty amount shows error', async ({ page }) => {
    await page.click('input[value="Transfer"]');

    await expect(
      page.locator('p.error', { hasText: 'The amount cannot be empty' })
    ).not.toHaveClass(/ng-hide/, { timeout: 10000 });
  });

  test('transfer with non-numeric amount shows error', async ({ page }) => {
    await page.fill('input#amount', 'abc');
    await page.click('input[value="Transfer"]');

    await expect(
      page.locator('p.error', { hasText: 'Please enter a valid amount' })
    ).not.toHaveClass(/ng-hide/, { timeout: 10000 });
  });

  test('transfer page has from and to account dropdowns', async ({ page }) => {
    await expect(page.locator('select#fromAccountId')).toBeVisible();
    await expect(page.locator('select#toAccountId')).toBeVisible();
    await expect(page.locator('input#amount')).toBeVisible();
  });

});
