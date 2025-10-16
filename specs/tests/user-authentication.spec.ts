import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test.describe('ユーザー認証', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    await loginPage.goto();
  });

  test('1.1 正常ログイン', async ({ page }) => {
    // 手順
    await loginPage.login('standard_user', 'secret_sauce');

    // 期待結果
    await inventoryPage.verifyOnInventoryPage();
    await expect(inventoryPage.cartIcon).toBeVisible();
  });

  test('1.2 無効な認証情報でのログイン', async ({ page }) => {
    // 手順
    await loginPage.login('invalid_user', 'wrong_password');

    // 期待結果
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Username and password do not match');
  });

  test('1.3 ロックされたユーザーでのログイン', async ({ page }) => {
    // 手順
    await loginPage.login('locked_out_user', 'secret_sauce');

    // 期待結果
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Sorry, this user has been locked out');
  });

  test('1.4 空のフィールドでのログイン', async ({ page }) => {
    // 手順
    await loginPage.login('', '');

    // 期待結果
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Username is required');
  });

  test('1.5 ユーザー名のみ入力でのログイン', async ({ page }) => {
    // 手順
    await loginPage.login('standard_user', '');

    // 期待結果
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Password is required');
  });

  test('1.6 パスワードのみ入力でのログイン', async ({ page }) => {
    // 手順
    await loginPage.login('', 'secret_sauce');

    // 期待結果
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Username is required');
  });
});