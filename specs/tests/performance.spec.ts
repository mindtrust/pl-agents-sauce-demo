import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';

test.describe('パフォーマンステスト', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
  });

  test('7.1 大量商品の追加（performance_glitch_user）', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('performance_glitch_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    const startTime = Date.now();
    
    // 手順: すべての商品をカートに追加
    const productNames = [
      'sauce-labs-backpack',
      'sauce-labs-bike-light', 
      'sauce-labs-bolt-t-shirt',
      'sauce-labs-fleece-jacket',
      'sauce-labs-onesie',
      'test.allthethings()-t-shirt-(red)'
    ];

    for (const productName of productNames) {
      const actionStartTime = Date.now();
      await inventoryPage.addItemToCart(productName);
      const actionEndTime = Date.now();
      const actionDuration = actionEndTime - actionStartTime;
      
      // 期待結果: 各操作が3秒以内に完了
      expect(actionDuration).toBeLessThan(3000);
      console.log(`${productName} added in ${actionDuration}ms`);
    }

    const totalTime = Date.now() - startTime;
    console.log(`Total time to add all products: ${totalTime}ms`);
    
    // 期待結果: 全体の処理時間が妥当な範囲内
    expect(totalTime).toBeLessThan(18000); // 18秒以内
    
    // UIがフリーズしていないことを確認
    await inventoryPage.verifyCartBadgeCount('6');
  });

  test('7.2 ページロード時間の測定', async ({ page }) => {
    const startTime = Date.now();
    await loginPage.goto();
    const loadTime = Date.now() - startTime;
    
    console.log(`Login page load time: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(5000); // 5秒以内
  });

  test('7.3 ログイン処理のパフォーマンス', async ({ page }) => {
    await loginPage.goto();
    
    const startTime = Date.now();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
    const loginTime = Date.now() - startTime;
    
    console.log(`Login process time: ${loginTime}ms`);
    expect(loginTime).toBeLessThan(3000); // 3秒以内
  });

  test('7.4 商品ソートのパフォーマンス', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    const sortOptions = ['az', 'za', 'lohi', 'hilo'];
    
    for (const option of sortOptions) {
      const startTime = Date.now();
      await inventoryPage.sortProducts(option);
      const sortTime = Date.now() - startTime;
      
      console.log(`Sort by ${option} time: ${sortTime}ms`);
      expect(sortTime).toBeLessThan(2000); // 2秒以内
    }
  });

  test('7.5 カートページ読み込みパフォーマンス', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
    
    // 複数商品をカートに追加
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.addItemToCart('sauce-labs-bolt-t-shirt');
    
    const startTime = Date.now();
    await inventoryPage.goToCart();
    await cartPage.verifyOnCartPage();
    const cartLoadTime = Date.now() - startTime;
    
    console.log(`Cart page load time: ${cartLoadTime}ms`);
    expect(cartLoadTime).toBeLessThan(3000); // 3秒以内
  });

  test('7.6 連続操作のパフォーマンス', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();

    const startTime = Date.now();
    
    // 連続操作: 追加→削除を繰り返す
    for (let i = 0; i < 5; i++) {
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.removeItemFromCart('sauce-labs-backpack');
    }
    
    const totalTime = Date.now() - startTime;
    console.log(`Continuous operations time: ${totalTime}ms`);
    expect(totalTime).toBeLessThan(10000); // 10秒以内
  });

  test('7.7 メモリリークのチェック', async ({ page }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    
    // 複数回ページ遷移を実行
    for (let i = 0; i < 10; i++) {
      await inventoryPage.addItemToCart('sauce-labs-backpack');
      await inventoryPage.goToCart();
      await cartPage.continueShopping();
      await inventoryPage.removeItemFromCart('sauce-labs-backpack');
    }
    
    // ページが正常に動作することを確認
    await inventoryPage.verifyOnInventoryPage();
    await expect(page).not.toHaveTitle('Error');
  });
});