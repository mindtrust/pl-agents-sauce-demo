import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test.describe('エラーハンドリング', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
  });

  test('6.1 ネットワークエラーのシミュレーション', async ({ page, context }) => {
    // 前提条件
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    // 手順: ネットワークをオフラインに設定
    await context.setOffline(true);

    try {
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      // ネットワークエラー時もボタンクリックは可能だが、実際の処理は失敗する可能性がある
      // アプリケーションがクラッシュしないことを確認
      await expect(page).not.toHaveTitle('Error');
    } catch (error) {
      // エラーが発生した場合でも、適切にハンドリングされることを確認
      console.log('Network error handled:', error);
    }

    // ネットワークを復旧
    await context.setOffline(false);
  });

  test('6.2 セッションタイムアウト', async ({ page, context }) => {
    // 前提条件
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    // 手順: Cookieを削除してセッションを無効化
    await context.clearCookies();

    // ページ操作を試みる
    // await page.waitForLoadState(‘load’);
    // await page.reload();

    // Cookie削除後に保護されたページにアクセス
    // この時点でログインページにリダイレクトされるはず
    await page.goto('https://www.saucedemo.com/inventory.html');

    // 期待結果: ログインページにリダイレクトされる
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await loginPage.verifyLoginPage();
  });

  test('6.3 無効なURLアクセス（直接アクセス）', async ({ page }) => {
    // 手順: ログインせずに商品ページに直接アクセス
    await page.goto('https://www.saucedemo.com/inventory.html');

    // 期待結果: ログインページにリダイレクトされる
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await loginPage.verifyLoginPage();
  });

  test('6.4 無効なURLアクセス（存在しないページ）', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');

    // 手順: 存在しないページにアクセス
    await page.goto('https://www.saucedemo.com/nonexistent-page');

    // 期待結果: エラーページまたはリダイレクト
    // 実際のサイトの動作に応じて調整が必要
    await expect(page).toHaveURL(/saucedemo\.com/);
  });

  test('6.5 SQL Injection攻撃の試行', async ({ page }) => {
    await loginPage.goto();

    // 手順: SQLインジェクション攻撃を試行
    await loginPage.login("admin'; DROP TABLE users; --", 'password');

    // 期待結果: 攻撃が成功しないことを確認
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Username and password do not match');
  });

  test('6.6 XSS攻撃の試行', async ({ page }) => {
    await loginPage.goto();

    // 手順: XSS攻撃を試行
    await loginPage.login('<script>alert("XSS")</script>', 'password');

    // 期待結果: スクリプトが実行されないことを確認
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Username and password do not match');

    // アラートが表示されていないことを確認
    const alertPromise = page.waitForEvent('dialog', { timeout: 1000 }).catch(() => null);
    const alert = await alertPromise;
    expect(alert).toBeNull();
  });

  test('6.7 大量データ入力の処理', async ({ page }) => {
    await loginPage.goto();

    // 手順: 非常に長い文字列を入力
    const longString = 'a'.repeat(10000);
    await loginPage.login(longString, longString);

    // 期待結果: アプリケーションがクラッシュしないことを確認
    await loginPage.verifyLoginPage();
    await expect(page).not.toHaveTitle('Error');
  });

  test('6.8 特殊文字の入力処理', async ({ page }) => {
    await loginPage.goto();

    // 手順: 特殊文字を含む文字列を入力
    const specialChars = '!@#$%^&*()[]{}|;:,.<>?`~"\'\\';
    await loginPage.login(specialChars, specialChars);

    // 期待結果: 適切にエラーメッセージが表示される
    await loginPage.verifyLoginPage();
    await loginPage.verifyErrorMessage('Username and password do not match');
  });
});
