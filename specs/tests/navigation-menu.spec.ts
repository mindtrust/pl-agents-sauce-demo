import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { SidebarMenu } from '../pages/SidebarMenu';

test.describe('ナビゲーションメニュー', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let sidebarMenu: SidebarMenu;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    sidebarMenu = new SidebarMenu(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
  });

  test('5.1 メニューを開く', async ({ page }) => {
    // 手順
    await sidebarMenu.openMenu();

    // 期待結果
    await sidebarMenu.verifyMenuOpen();
  });

  test('5.2 All Itemsリンク', async ({ page }) => {
    // 前提条件
    await sidebarMenu.openMenu();
    await sidebarMenu.verifyMenuOpen();

    // 手順
    await sidebarMenu.clickAllItems();

    // 期待結果
    await inventoryPage.verifyOnInventoryPage();
  });

  test('5.3 Aboutリンク', async ({ page }) => {
    // 前提条件
    await sidebarMenu.openMenu();
    await sidebarMenu.verifyMenuOpen();

    // 手順
    await sidebarMenu.clickAbout();

    // 期待結果
    await expect(page).toHaveURL(/saucelabs\.com/);
  });

  test('5.4 ログアウト', async ({ page }) => {
    // 前提条件
    await sidebarMenu.openMenu();
    await sidebarMenu.verifyMenuOpen();

    // 手順
    await sidebarMenu.logout();

    // 期待結果
    await loginPage.verifyLoginPage();
    await loginPage.verifyFieldsAreEmpty();
  });

  test('5.5 アプリケーション状態のリセット', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.verifyCartBadgeCount('2');
    await sidebarMenu.openMenu();

    // 手順
    await sidebarMenu.resetAppState();
    // await page.reload();

    // 期待結果
    await inventoryPage.verifyCartBadgeCount('0');
    // await inventoryPage.verifyItemInCart('sauce-labs-backpack', false);
    // await inventoryPage.verifyItemInCart('sauce-labs-bike-light', false);
  });

  test('5.6 メニューを閉じる', async ({ page }) => {
    // 前提条件
    await sidebarMenu.openMenu();
    await sidebarMenu.verifyMenuOpen();

    // 手順
    await sidebarMenu.closeMenu();

    // 期待結果
    await expect(sidebarMenu.allItemsLink).not.toBeVisible();
  });

  test('5.7 メニュー開閉の繰り返し', async ({ page }) => {
    // 手順1: メニューを開く
    await sidebarMenu.openMenu();
    await sidebarMenu.verifyMenuOpen();

    // 手順2: メニューを閉じる
    await sidebarMenu.closeMenu();
    await expect(sidebarMenu.allItemsLink).not.toBeVisible();

    // 手順3: 再度メニューを開く
    await sidebarMenu.openMenu();
    await sidebarMenu.verifyMenuOpen();
  });
});
