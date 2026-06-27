const { test, expect } = require('@playwright/test');
const { TEST_USER } = require('./constants');

test.describe('Authentication', () => {

  test('register a new user', async ({ page }) => {
    const suffix = String(Date.now()).slice(-5);
    const uniqueUsername = `rg_${suffix}`;

    await page.goto('/parabank/register.htm');

    await page.fill('input[id="customer.firstName"]', TEST_USER.firstName);
    await page.fill('input[id="customer.lastName"]', TEST_USER.lastName);
    await page.fill('input[id="customer.address.street"]', TEST_USER.address);
    await page.fill('input[id="customer.address.city"]', TEST_USER.city);
    await page.fill('input[id="customer.address.state"]', TEST_USER.state);
    await page.fill('input[id="customer.address.zipCode"]', TEST_USER.zipCode);
    await page.fill('input[id="customer.phoneNumber"]', TEST_USER.phone);
    await page.fill('input[id="customer.ssn"]', '987-65-4321');
    await page.fill('input[id="customer.username"]', uniqueUsername);
    await page.fill('input[id="customer.password"]', TEST_USER.password);
    await page.fill('input[id="repeatedPassword"]', TEST_USER.password);

    await page.click('input[value="Register"]');

    await expect(page.locator('#rightPanel')).toContainText('Your account was created successfully');
  });

  test('login with valid credentials', async ({ page }) => {
    await page.goto('/parabank/index.htm');

    await page.fill('input[name="username"]', TEST_USER.username);
    await page.fill('input[name="password"]', TEST_USER.password);
    await page.click('input[value="Log In"]');

    await expect(page).toHaveURL(/overview/);
    await expect(page.locator('h1.title', { hasText: 'Accounts Overview' })).toBeVisible();
  });

  test('login fails with wrong password', async ({ page }) => {
    await page.goto('/parabank/index.htm');

    await page.fill('input[name="username"]', TEST_USER.username);
    await page.fill('input[name="password"]', 'wrongpassword');
    await page.click('input[value="Log In"]');

    await expect(page.locator('#rightPanel p.error')).toBeVisible();
    await expect(page.locator('#rightPanel p.error')).toContainText('The username and password could not be verified');
  });

  test('logout ends the session', async ({ page }) => {
    await page.goto('/parabank/index.htm');
    await page.fill('input[name="username"]', TEST_USER.username);
    await page.fill('input[name="password"]', TEST_USER.password);
    await page.click('input[value="Log In"]');
    await page.waitForURL(/overview/);

    await page.click('a[href*="logout"]');

    await expect(page).toHaveURL(/index/);
    await expect(page.locator('input[name="username"]')).toBeVisible();
  });

  test('login fails with empty fields', async ({ page }) => {
    await page.goto('/parabank/index.htm');
    await page.click('input[value="Log In"]');

    await expect(page.locator('#rightPanel p.error')).toBeVisible();
  });

});
