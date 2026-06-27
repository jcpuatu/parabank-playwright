const { test, expect } = require('@playwright/test');
const { login } = require('./helpers');

test.describe('Loan Requests', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('a[href*="requestloan"]');
    await page.waitForURL(/requestloan/);
  });

  test('loan request page loads with required fields', async ({ page }) => {
    await expect(page.locator('input#amount')).toBeVisible();
    await expect(page.locator('input#downPayment')).toBeVisible();
    await expect(page.locator('select#fromAccountId')).toBeVisible();
  });

  test('loan is approved for valid request', async ({ page }) => {
    await page.fill('input#amount', '1000');
    await page.fill('input#downPayment', '100');

    const fromValue = await page.locator('select#fromAccountId option').first().getAttribute('value');
    await page.selectOption('select#fromAccountId', fromValue);

    await page.click('input[value="Apply Now"]');

    await expect(page.locator('#loanRequestApproved')).not.toHaveClass(/ng-hide/, { timeout: 15000 });
    await expect(page.locator('#loanRequestApproved')).toContainText('Congratulations, your loan has been approved');
  });

  test('loan is declined when amount is too high', async ({ page }) => {
    await page.fill('input#amount', '999999999');
    await page.fill('input#downPayment', '100');

    const fromValue = await page.locator('select#fromAccountId option').first().getAttribute('value');
    await page.selectOption('select#fromAccountId', fromValue);

    await page.click('input[value="Apply Now"]');

    await expect(page.locator('#loanRequestDenied')).not.toHaveClass(/ng-hide/, { timeout: 15000 });
  });

  test('loan form account selector is pre-populated with user accounts', async ({ page }) => {
    const options = page.locator('select#fromAccountId option');
    await expect(options).not.toHaveCount(0);

    const firstValue = await options.first().getAttribute('value');
    expect(parseInt(firstValue)).toBeGreaterThan(0);
  });

  test('loan result sections are hidden before form is submitted', async ({ page }) => {
    await expect(page.locator('#loanRequestApproved')).toBeHidden();
    await expect(page.locator('#loanRequestDenied')).toBeHidden();
    await expect(page.locator('input[value="Apply Now"]')).toBeEnabled();
  });

});
