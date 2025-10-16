import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';

test.describe('商品カタログ', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let productDetailPage: ProductDetailPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    productDetailPage = new ProductDetailPage(page);
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
  });

  test('2.1 商品一覧の表示', async ({ page }) => {
    // 期待結果
    await inventoryPage.verifyProductCount(6);
    
    // 各商品に名前、説明、価格、画像、Add to cartボタンがあることを確認
    const productElements = await page.locator('[data-test="inventory-item"]').all();
    for (const product of productElements) {
      await expect(product.locator('[data-test="inventory-item-name"]')).toBeVisible();
      await expect(product.locator('[data-test="inventory-item-desc"]')).toBeVisible();
      await expect(product.locator('[data-test="inventory-item-price"]')).toBeVisible();
      await expect(product.locator('img')).toBeVisible();
      await expect(product.locator('[data-test^="add-to-cart"]')).toBeVisible();
    }
  });

  test('2.2 商品のソート（名前：A-Z）', async ({ page }) => {
    // 手順
    await inventoryPage.sortProducts('az');

    // 期待結果
    const firstProductName = await inventoryPage.getFirstProductName();
    expect(firstProductName).toBe('Sauce Labs Backpack');
  });

  test('2.3 商品のソート（名前：Z-A）', async ({ page }) => {
    // 手順
    await inventoryPage.sortProducts('za');

    // 期待結果
    const firstProductName = await inventoryPage.getFirstProductName();
    expect(firstProductName).toBe('Test.allTheThings() T-Shirt (Red)');
  });

  test('2.4 商品のソート（価格：低→高）', async ({ page }) => {
    // 手順
    await inventoryPage.sortProducts('lohi');

    // 期待結果
    const firstProductName = await inventoryPage.getFirstProductName();
    const firstProductPrice = await inventoryPage.getFirstProductPrice();
    expect(firstProductName).toBe('Sauce Labs Onesie');
    expect(firstProductPrice).toBe('$7.99');
  });

  test('2.5 商品のソート（価格：高→低）', async ({ page }) => {
    // 手順
    await inventoryPage.sortProducts('hilo');

    // 期待結果
    const firstProductName = await inventoryPage.getFirstProductName();
    const firstProductPrice = await inventoryPage.getFirstProductPrice();
    expect(firstProductName).toBe('Sauce Labs Fleece Jacket');
    expect(firstProductPrice).toBe('$49.99');
  });

  test('2.6 商品詳細ページへのアクセス（商品名クリック）', async ({ page }) => {
    // 手順
    await inventoryPage.clickProductName('Sauce Labs Backpack');

    // 期待結果
    await productDetailPage.verifyOnProductDetailPage();
    await productDetailPage.verifyProductDetails('Sauce Labs Backpack', '$29.99');
  });

  test('2.7 商品詳細ページへのアクセス（商品画像クリック）', async ({ page }) => {
    // 手順
    await inventoryPage.clickProductImage('Sauce Labs Bike Light');

    // 期待結果
    await productDetailPage.verifyOnProductDetailPage();
    await productDetailPage.verifyProductDetails('Sauce Labs Bike Light', '$9.99');
  });

  test('2.8 商品詳細ページから商品一覧に戻る', async ({ page }) => {
    // 手順
    await inventoryPage.clickProductName('Sauce Labs Bolt T-Shirt');
    await productDetailPage.verifyOnProductDetailPage();
    await productDetailPage.backToProducts();

    // 期待結果
    await inventoryPage.verifyOnInventoryPage();
  });
});