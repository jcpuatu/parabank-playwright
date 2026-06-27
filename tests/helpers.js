const { TEST_USER } = require('./constants');

async function login(page) {
  await page.goto('/parabank/index.htm');
  await page.fill('input[name="username"]', TEST_USER.username);
  await page.fill('input[name="password"]', TEST_USER.password);
  await page.click('input[value="Log In"]');
  await page.waitForURL(/overview/);
}

module.exports = { login };
