const { chromium } = require('@playwright/test');
const { TEST_USER } = require('./tests/constants');

async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto('https://parabank.parasoft.com/parabank/index.htm');
  await page.fill('input[name="username"]', TEST_USER.username);
  await page.fill('input[name="password"]', TEST_USER.password);
  await page.click('input[value="Log In"]');

  try {
    await page.waitForURL(/overview/, { timeout: 8000 });
    await browser.close();
    return;
  } catch {
    // user doesn't exist yet, register them
  }

  await page.goto('https://parabank.parasoft.com/parabank/register.htm');
  await page.fill('input[id="customer.firstName"]', TEST_USER.firstName);
  await page.fill('input[id="customer.lastName"]', TEST_USER.lastName);
  await page.fill('input[id="customer.address.street"]', TEST_USER.address);
  await page.fill('input[id="customer.address.city"]', TEST_USER.city);
  await page.fill('input[id="customer.address.state"]', TEST_USER.state);
  await page.fill('input[id="customer.address.zipCode"]', TEST_USER.zipCode);
  await page.fill('input[id="customer.phoneNumber"]', TEST_USER.phone);
  await page.fill('input[id="customer.ssn"]', TEST_USER.ssn);
  await page.fill('input[id="customer.username"]', TEST_USER.username);
  await page.fill('input[id="customer.password"]', TEST_USER.password);
  await page.fill('input[id="repeatedPassword"]', TEST_USER.password);
  await page.click('input[value="Register"]');
  await page.waitForSelector('#rightPanel');

  await browser.close();
}

module.exports = globalSetup;
