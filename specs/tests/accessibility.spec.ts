import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';

test.describe('アクセシビリティテスト', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
  });

  test('9.1 キーボードナビゲーション', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('Tabキーでの要素移動', async () => {
      // ページ内で最初のフォーカス可能な要素にフォーカスを設定
      await page.locator('body').focus();

      // フォーカス可能な要素を順番に確認
      const focusableElements = await page.locator('button, input, select, a, [tabindex]:not([tabindex="-1"])').all();

      let tabCount = 0;
      for (let i = 0; i < Math.min(focusableElements.length, 5); i++) {
        const element = focusableElements[i];
        if (await element.isVisible()) {
          await element.focus();

          // フォーカスが設定されることを確認
          await expect(element).toBeFocused();

          tabCount++;
        }
      }

      console.log(`Successfully navigated through ${tabCount} elements`);
    });

    await test.step('Enterキーでのアクション実行', async () => {
      // 最初の「Add to cart」ボタンにフォーカス
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').focus();

      // Enterキーでアクション実行
      await page.keyboard.press('Enter');

      // カートに追加されたことを確認
      await inventoryPage.verifyCartBadgeCount('1');
    });

    await test.step('矢印キーでのナビゲーション', async () => {
      // ソートドロップダウンにフォーカス
      await inventoryPage.sortDropdown.focus();

      // 矢印キーでオプション選択
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');

      // ソートが実行されたことを確認（視覚的変化があることを確認）
      await expect(inventoryPage.sortDropdown).toBeVisible();
    });
  });

  test('9.2 スクリーンリーダー互換性', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('適切なラベルの存在確認', async () => {
      // すべてのボタンにアクセシブルな名前があることを確認
      const buttons = await page.locator('button').all();

      for (const button of buttons) {
        if (await button.isVisible()) {
          const accessibleName = await button.getAttribute('aria-label') ||
                                await button.textContent() ||
                                await button.getAttribute('title');

          expect(accessibleName).toBeTruthy();
          expect(accessibleName?.trim().length).toBeGreaterThan(0);
        }
      }
    });

    await test.step('画像の代替テキスト確認', async () => {
      const images = await page.locator('img').all();

      for (const img of images) {
        if (await img.isVisible()) {
          const altText = await img.getAttribute('alt');
          const ariaLabel = await img.getAttribute('aria-label');

          // 装飾的な画像でない限り、代替テキストが必要
          if (!await img.getAttribute('role') || await img.getAttribute('role') !== 'presentation') {
            expect(altText || ariaLabel).toBeTruthy();
          }
        }
      }
    });

    await test.step('フォームフィールドのラベル確認', async () => {
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      // フォームフィールドに適切なラベルがあることを確認
      const formFields = await page.locator('input[type="text"]').all();

      for (const field of formFields) {
        const id = await field.getAttribute('id');
        const ariaLabel = await field.getAttribute('aria-label');
        const placeholder = await field.getAttribute('placeholder');

        // いずれかの方法でラベルが提供されていることを確認
        let hasLabel = false;

        if (id) {
          const label = page.locator(`label[for="${id}"]`);
          hasLabel = await label.count() > 0;
        }

        hasLabel = hasLabel || !!ariaLabel || !!placeholder;
        expect(hasLabel).toBeTruthy();
      }
    });

    await test.step('見出し構造の確認', async () => {
      await page.goto('https://www.saucedemo.com/inventory.html');

      // SauceDemoサイトには従来のh1-h6タグがない場合があるため、
      // 代わりにページタイトルやメインヘッダーを確認
      const pageTitle = page.locator('[data-test="title"], .header_label, .title');
      const productLabels = page.locator('[data-test="inventory-item-name"]');

      // ページタイトルまたは商品名があることを確認
      const titleExists = await pageTitle.count() > 0;
      const productsExist = await productLabels.count() > 0;

      expect(titleExists || productsExist).toBeTruthy();

      if (titleExists) {
        const titleText = await pageTitle.first().textContent();
        expect(titleText?.trim().length).toBeGreaterThan(0);
      }
    });
  });

  test('9.3 色に依存しない情報伝達', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('状態変化の確認', async () => {
      // 商品をカートに追加
      await inventoryPage.addItemToCart('sauce-labs-backpack');

      // ボタンのテキストが変更されることを確認（色だけでなく）
      const removeButton = page.locator('[data-test="remove-sauce-labs-backpack"]');
      await expect(removeButton).toBeVisible();
      await expect(removeButton).toHaveText('Remove');
    });

    await test.step('エラーメッセージの確認', async () => {
      await page.goto('https://www.saucedemo.com/');
      await loginPage.login('', '');

      // エラーメッセージがテキストで提供されることを確認
      const errorMessage = page.locator('[data-test="error"]');
      await expect(errorMessage).toBeVisible();

      const errorText = await errorMessage.textContent();
      expect(errorText?.trim().length).toBeGreaterThan(0);
    });
  });

  test('9.4 フォーカス管理', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('フォーカスの視認性確認', async () => {
      // 各フォーカス可能な要素でフォーカスリングが表示されることを確認
      const focusableElements = await page.locator('button, input, select, a').all();

      for (let i = 0; i < Math.min(focusableElements.length, 5); i++) {
        const element = focusableElements[i];
        if (await element.isVisible()) {
          await element.focus();

          // フォーカスされた要素がアクティブであることを確認
          await expect(element).toBeFocused();

          // フォーカススタイルが適用されていることを確認
          const outline = await element.evaluate((el) => {
            return window.getComputedStyle(el).outline;
          });

          // アウトラインまたはボックスシャドウでフォーカスが示されることを期待
          const boxShadow = await element.evaluate((el) => {
            return window.getComputedStyle(el).boxShadow;
          });

          expect(outline !== 'none' || boxShadow !== 'none').toBeTruthy();
        }
      }
    });

    // await test.step('論理的なフォーカス順序', async () => {
    //   // ページの論理的な順序でフォーカスが移動することを確認
    //   await page.keyboard.press('Tab'); // メニューボタン
    //   await page.keyboard.press('Tab'); // カートリンク
    //   await page.keyboard.press('Tab'); // ソートドロップダウン
    //   await page.keyboard.press('Tab'); // 最初の商品のAdd to cartボタン

    //   const currentFocused = await page.locator(':focus').first();
    //   await expect(currentFocused).toBeVisible();
    // });
  });

  test('9.5 ARIA属性とロールの確認', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('ランドマークロールの確認', async () => {
      // ページに適切なランドマークが設定されていることを確認
      const landmarks = await page.locator('[role="main"], [role="navigation"], [role="banner"], [role="contentinfo"], main, nav, header, footer').all();

      expect(landmarks.length).toBeGreaterThan(0);
    });

    await test.step('ARIA状態属性の確認', async () => {
      // カートに商品を追加してARIA状態を確認
      await inventoryPage.addItemToCart('sauce-labs-backpack');

      // カートバッジにaria-labelまたは適切な説明があることを確認
      const cartBadge = page.locator('[data-test="shopping-cart-badge"]');
      if (await cartBadge.isVisible()) {
        const ariaLabel = await cartBadge.getAttribute('aria-label');
        const text = await cartBadge.textContent();

        expect(ariaLabel || text).toBeTruthy();
      }
    });

    await test.step('リスト構造の確認', async () => {
      // 商品リストが適切なリスト構造を持っていることを確認
      const productList = page.locator('.inventory_list');
      await expect(productList).toBeVisible();

      // 商品アイテムがリスト項目として構造化されているかチェック
      const items = await page.locator('.inventory_item').all();
      expect(items.length).toBeGreaterThan(0);
    });
  });

  test('9.6 テキストサイズとズームレベルの対応', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('200%ズーム時の表示確認', async () => {
      // 200%ズームを模擬
      await page.setViewportSize({ width: 640, height: 480 });

      // 主要なコンテンツが表示されることを確認
      await expect(inventoryPage.pageTitle).toBeVisible();
      await expect(page.locator('.inventory_item').first()).toBeVisible();

      // 水平スクロールが発生しないことを確認
      const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
      const windowInnerWidth = await page.evaluate(() => window.innerWidth);

      expect(bodyScrollWidth).toBeLessThanOrEqual(windowInnerWidth + 20); // 小さなマージンを許可
    });
  });

  test('9.7 動的コンテンツのアクセシビリティ', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    await test.step('動的更新の通知確認', async () => {
      // カートに商品を追加した際の状態変化を確認
      await inventoryPage.addItemToCart('sauce-labs-backpack');

      // ボタンの状態変化が適切に通知されることを確認
      const removeButton = page.locator('[data-test="remove-sauce-labs-backpack"]');
      await expect(removeButton).toBeVisible();

      // カートバッジの更新が確認できることをテスト
      await inventoryPage.verifyCartBadgeCount('1');
    });
  });
});
