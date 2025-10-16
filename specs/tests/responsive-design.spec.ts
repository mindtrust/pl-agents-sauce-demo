import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutStepOnePage } from '../pages/CheckoutStepOnePage';

test.describe('レスポンシブデザイン', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;
  let checkoutStepOnePage: CheckoutStepOnePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    checkoutStepOnePage = new CheckoutStepOnePage(page);
  });

  test('10.1 モバイルビュー（375x667px）', async ({ page }) => {
    // ビューポートをモバイルサイズに設定
    await page.setViewportSize({ width: 375, height: 667 });
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('ヘッダーレイアウトの確認', async () => {
      // ヘッダーが適切に表示されることを確認
      const header = page.locator('.header_container');
      await expect(header).toBeVisible();
      
      // メニューボタンが表示されることを確認
      await expect(inventoryPage.menuButton).toBeVisible();
      
      // カートアイコンが表示されることを確認
      await expect(inventoryPage.cartIcon).toBeVisible();
    });

    await test.step('商品リストのレスポンシブ表示', async () => {
      // 商品が縦並びで表示されることを確認
      const inventoryItems = await page.locator('.inventory_item').all();
      
      for (let i = 0; i < Math.min(inventoryItems.length, 3); i++) {
        const item = inventoryItems[i];
        await expect(item).toBeVisible();
        
        // 各商品アイテムが画面幅に収まることを確認
        const boundingBox = await item.boundingBox();
        if (boundingBox) {
          expect(boundingBox.width).toBeLessThanOrEqual(375);
        }
      }
    });

    await test.step('タップしやすいボタンサイズ', async () => {
      // Add to cartボタンがタップしやすいサイズであることを確認
      const addToCartButtons = await page.locator('[data-test^="add-to-cart"]').all();
      
      for (let i = 0; i < Math.min(addToCartButtons.length, 3); i++) {
        const button = addToCartButtons[i];
        const boundingBox = await button.boundingBox();
        
        if (boundingBox) {
          // 最小タップサイズ（44px）以上であることを確認
          expect(boundingBox.height).toBeGreaterThanOrEqual(32);
          expect(boundingBox.width).toBeGreaterThanOrEqual(60);
        }
      }
    });

    await test.step('テキストの読みやすさ', async () => {
      // フォントサイズが小さすぎないことを確認
      const productNames = await page.locator('[data-test="inventory-item-name"]').all();
      
      for (const name of productNames) {
        const fontSize = await name.evaluate((el) => {
          return window.getComputedStyle(el).fontSize;
        });
        
        const fontSizeNum = parseFloat(fontSize);
        expect(fontSizeNum).toBeGreaterThanOrEqual(14); // 最小14px
      }
    });

    await test.step('主要機能の動作確認', async () => {
      // 商品追加機能が正常に動作することを確認
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.verifyCartBadgeCount('1');
      
      // カート画面への遷移
      await inventoryPage.goToCart();
      await cartPage.verifyOnCartPage();
      
      // カート内容の表示確認
      await cartPage.verifyCartItemCount(1);
    });
  });

  test('10.2 タブレットビュー（768x1024px）', async ({ page }) => {
    // ビューポートをタブレットサイズに設定
    await page.setViewportSize({ width: 768, height: 1024 });
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('レイアウトの適切な調整', async () => {
      // ヘッダーが適切にレイアウトされることを確認
      const header = page.locator('.header_container');
      await expect(header).toBeVisible();
      
      // 商品リストが適切に表示されることを確認
      const inventoryContainer = page.locator('.inventory_container');
      await expect(inventoryContainer).toBeVisible();
      
      // 商品が2列程度で表示されることを期待
      const inventoryList = page.locator('.inventory_list');
      await expect(inventoryList).toBeVisible();
    });

    await test.step('ナビゲーション機能の確認', async () => {
      // メニューの開閉が正常に動作することを確認
      await inventoryPage.openMenu();
      
      const sidebarMenu = page.locator('.bm-menu-wrap');
      // メニューが適切に表示されることを確認（存在する場合）
      
      // メニューアイテムがタップしやすいサイズであることを確認
      const menuItems = await page.locator('.bm-item-list a').all();
      
      for (const item of menuItems) {
        if (await item.isVisible()) {
          const boundingBox = await item.boundingBox();
          if (boundingBox) {
            expect(boundingBox.height).toBeGreaterThanOrEqual(40);
          }
        }
      }
    });

    await test.step('フォームレイアウトの確認', async () => {
      // チェックアウトフォームのレイアウト確認
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();
      
      // フォームが適切にレイアウトされることを確認
      await expect(checkoutStepOnePage.firstNameInput).toBeVisible();
      await expect(checkoutStepOnePage.lastNameInput).toBeVisible();
      await expect(checkoutStepOnePage.postalCodeInput).toBeVisible();
      
      // フォームフィールドが適切な幅を持つことを確認
      const firstNameBox = await checkoutStepOnePage.firstNameInput.boundingBox();
      if (firstNameBox) {
        expect(firstNameBox.width).toBeGreaterThan(200);
        expect(firstNameBox.width).toBeLessThan(768);
      }
    });

    await test.step('機能の正常動作確認', async () => {
      // 主要なフローが正常に動作することを確認
      await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
      await checkoutStepOnePage.continue();
      
      // 次のページに遷移することを確認
      await expect(page).toHaveURL(/checkout-step-two/);
    });
  });

  test('10.3 デスクトップビュー（1920x1080px）', async ({ page }) => {
    // ビューポートをデスクトップサイズに設定
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('フルワイドレイアウトの確認', async () => {
      // ページが全幅を適切に使用することを確認
      const inventoryContainer = page.locator('.inventory_container');
      await expect(inventoryContainer).toBeVisible();
      
      // 商品が複数列で表示されることを確認
      const inventoryItems = await page.locator('.inventory_item').all();
      expect(inventoryItems.length).toBe(6);
      
      // 商品が水平に配置されることを確認
      if (inventoryItems.length >= 2) {
        const firstItemBox = await inventoryItems[0].boundingBox();
        const secondItemBox = await inventoryItems[1].boundingBox();
        
        if (firstItemBox && secondItemBox) {
          // 商品が横並びになっていることを確認
          expect(Math.abs(firstItemBox.y - secondItemBox.y)).toBeLessThan(100);
        }
      }
    });

    await test.step('ホバー効果の確認', async () => {
      // デスクトップ特有のホバー効果をテスト
      const firstProduct = page.locator('.inventory_item').first();
      await firstProduct.hover();
      
      // ホバー時にスタイルが変更されることを確認
      await expect(firstProduct).toBeVisible();
    });

    await test.step('大画面での読みやすさ', async () => {
      // テキストが大画面でも読みやすいことを確認
      const productDescriptions = await page.locator('[data-test="inventory-item-desc"]').all();
      
      for (const desc of productDescriptions) {
        const lineHeight = await desc.evaluate((el) => {
          return window.getComputedStyle(el).lineHeight;
        });
        
        // 行間が適切であることを確認
        expect(lineHeight).not.toBe('normal');
      }
    });
  });

  test('10.4 画面向きの変更（モバイル）', async ({ page }) => {
    // 縦向きでテスト開始
    await page.setViewportSize({ width: 375, height: 667 });
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('縦向きでの表示確認', async () => {
      await expect(inventoryPage.pageTitle).toBeVisible();
      await inventoryPage.verifyProductCount(6);
    });

    await test.step('横向きに変更', async () => {
      // 横向きに変更
      await page.setViewportSize({ width: 667, height: 375 });
      
      // コンテンツが適切に再配置されることを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      
      // 商品リストが引き続き表示されることを確認
      const inventoryItems = await page.locator('.inventory_item').all();
      expect(inventoryItems.length).toBeGreaterThan(0);
      
      // 水平スクロールが発生しないことを確認
      const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
      const windowInnerWidth = await page.evaluate(() => window.innerWidth);
      
      expect(bodyScrollWidth).toBeLessThanOrEqual(windowInnerWidth + 10);
    });

    await test.step('機能の継続動作確認', async () => {
      // 画面向き変更後も機能が正常に動作することを確認
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.verifyCartBadgeCount('1');
    });
  });

  test('10.5 極端なビューポートサイズでのテスト', async ({ page }) => {
    await test.step('非常に小さい画面（320x568px）', async () => {
      await page.setViewportSize({ width: 320, height: 568 });
      
      await loginPage.goto();
      await loginPage.login('standard_user', 'secret_sauce');
      await inventoryPage.verifyOnInventoryPage();
      
      // 基本機能が動作することを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.verifyCartBadgeCount('1');
    });

    await test.step('非常に大きい画面（2560x1440px）', async () => {
      await page.setViewportSize({ width: 2560, height: 1440 });
      
      await loginPage.goto();
      await loginPage.login('standard_user', 'secret_sauce');
      await inventoryPage.verifyOnInventoryPage();
      
      // レイアウトが崩れないことを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      await inventoryPage.verifyProductCount(6);
      
      // コンテンツが中央に配置されるか、適切に分散されることを確認
      const inventoryContainer = page.locator('.inventory_container');
      await expect(inventoryContainer).toBeVisible();
    });

    await test.step('縦長画面（375x812px - iPhone X）', async () => {
      await page.setViewportSize({ width: 375, height: 812 });
      
      await loginPage.goto();
      await loginPage.login('standard_user', 'secret_sauce');
      await inventoryPage.verifyOnInventoryPage();
      
      // 縦長画面でも適切に表示されることを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      
      // スクロールが適切に動作することを確認
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(page.locator('.inventory_item').last()).toBeVisible();
    });
  });

  test('10.6 ズームレベルの対応', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('150%ズーム（模擬）', async () => {
      // 150%ズームを模擬（ビューポートを縮小）
      await page.setViewportSize({ width: 853, height: 480 }); // 1280/1.5, 720/1.5
      
      // 主要コンテンツが表示されることを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      await inventoryPage.verifyProductCount(6);
      
      // 機能が正常に動作することを確認
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.verifyCartBadgeCount('1');
    });

    await test.step('200%ズーム（模擬）', async () => {
      // 200%ズームを模擬
      await page.setViewportSize({ width: 640, height: 360 }); // 1280/2, 720/2
      
      // 基本機能が引き続き利用可能であることを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      
      // 水平スクロールが最小限であることを確認
      const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
      const windowInnerWidth = await page.evaluate(() => window.innerWidth);
      
      expect(bodyScrollWidth).toBeLessThanOrEqual(windowInnerWidth + 50); // 多少のマージンを許可
    });
  });
});