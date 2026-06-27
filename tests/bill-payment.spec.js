const { test, expect } = require('@playwright/test');
const { login } = require('./helpers');

const PAYEE = {
  name: 'Manila Electric Co',
  street: '456 Power St',
  city: 'Manila',
  state: 'Metro Manila',
  zip: '1000',
  phone: '09171234567',
  account: '88991234',
};

test.describe('Bill Payment', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.click('a[href*="billpay"]');
    await page.waitForURL(/billpay/);
  });

  async function fillPayeeDetails(page, overrides = {}) {
    await page.fill('input[name="payee.name"]', overrides.name ?? PAYEE.name);
    await page.fill('input[name="payee.address.street"]', overrides.street ?? PAYEE.street);
    await page.fill('input[name="payee.address.city"]', overrides.city ?? PAYEE.city);
    await page.fill('input[name="payee.address.state"]', overrides.state ?? PAYEE.state);
    await page.fill('input[name="payee.address.zipCode"]', overrides.zip ?? PAYEE.zip);
    await page.fill('input[name="payee.phoneNumber"]', overrides.phone ?? PAYEE.phone);
    await page.fill('input[name="payee.accountNumber"]', overrides.account ?? PAYEE.account);
    await page.fill('input[name="verifyAccount"]', overrides.verifyAccount ?? PAYEE.account);
    await page.fill('input[name="amount"]', overrides.amount ?? '150.00');
  }

  test('bill payment page loads with form fields', async ({ page }) => {
    await expect(page.locator('input[name="payee.name"]')).toBeVisible();
    await expect(page.locator('input[name="payee.address.street"]')).toBeVisible();
    await expect(page.locator('input[name="payee.phoneNumber"]')).toBeVisible();
    await expect(page.locator('input[name="payee.accountNumber"]')).toBeVisible();
    await expect(page.locator('input[name="amount"]')).toBeVisible();
  });

  test('successful bill payment', async ({ page }) => {
    await fillPayeeDetails(page);

    const fromValue = await page.locator('select[name="fromAccountId"] option').first().getAttribute('value');
    await page.selectOption('select[name="fromAccountId"]', fromValue);

    await page.click('input[value="Send Payment"]');

    await expect(page.locator('#billpayResult h1')).toContainText('Bill Payment Complete');
    await expect(page.locator('#billpayResult')).toContainText('Manila Electric Co');
    await expect(page.locator('#billpayResult')).toContainText('$150.00');
  });

  test('submit with empty payee name shows error', async ({ page }) => {
    await page.click('input[value="Send Payment"]');

    await expect(page.locator('span[id="validationModel-name"]')).toBeVisible();
  });

  test('submit with missing required fields shows errors', async ({ page }) => {
    await page.fill('input[name="payee.name"]', PAYEE.name);
    await page.click('input[value="Send Payment"]');

    await expect(page.locator('span.error:visible').first()).toBeVisible();
  });

  test('submit with empty payment amount shows error', async ({ page }) => {
    await fillPayeeDetails(page, { amount: '' });

    const fromValue = await page.locator('select[name="fromAccountId"] option').first().getAttribute('value');
    await page.selectOption('select[name="fromAccountId"]', fromValue);

    await page.click('input[value="Send Payment"]');

    await expect(page.locator('span.error:visible').first()).toBeVisible();
  });

});
