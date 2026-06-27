const { test, expect } = require('@playwright/test');
const { login } = require('./helpers');

test.describe('Account Management', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('accounts overview shows account list with balances', async ({ page }) => {
    await expect(page.locator('h1.title', { hasText: 'Accounts Overview' })).toBeVisible();
    await expect(page.locator('table#accountTable')).toBeVisible();
    await expect(page.locator('table#accountTable tbody tr').first()).toBeVisible();
  });

  test('account number links to account detail page', async ({ page }) => {
    const firstAccountLink = page.locator('table#accountTable tbody tr td a').first();
    const accountId = await firstAccountLink.textContent();

    await firstAccountLink.click();

    await expect(page).toHaveURL(/activity/);
    await expect(page.locator('#accountId')).toContainText(accountId.trim());
  });

  test('account activity shows transaction history', async ({ page }) => {
    await page.locator('table#accountTable tbody tr td a').first().click();
    await page.waitForURL(/activity/);

    await expect(page.locator('h1.title', { hasText: 'Account Activity' })).toBeVisible();
    await expect(page.locator('#transactionTable')).toBeVisible();
  });

  test('account detail shows account type and balance', async ({ page }) => {
    await page.locator('table#accountTable tbody tr td a').first().click();
    await page.waitForURL(/activity/);

    await expect(page.locator('#accountType')).toBeVisible();
    await expect(page.locator('#balance')).toBeVisible();
  });

});
