import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';

test.describe('ショッピングカート', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;
  let productDetailPage: ProductDetailPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    productDetailPage = new ProductDetailPage(page);
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
  });

  test('3.1 商品をカートに追加（商品一覧から）', async ({ page }) => {
    // 手順
    await inventoryPage.addItemToCart('sauce-labs-backpack');

    // 期待結果
    await inventoryPage.verifyItemInCart('sauce-labs-backpack', true);
    await inventoryPage.verifyCartBadgeCount('1');
  });

  test('3.2 複数商品をカートに追加', async ({ page }) => {
    // 手順
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.addItemToCart('sauce-labs-bolt-t-shirt');

    // 期待結果
    await inventoryPage.verifyItemInCart('sauce-labs-backpack', true);
    await inventoryPage.verifyItemInCart('sauce-labs-bike-light', true);
    await inventoryPage.verifyItemInCart('sauce-labs-bolt-t-shirt', true);
    await inventoryPage.verifyCartBadgeCount('3');
  });

  test('3.3 商品をカートから削除（商品一覧から）', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.verifyItemInCart('sauce-labs-backpack', true);

    // 手順
    await inventoryPage.removeItemFromCart('sauce-labs-backpack');

    // 期待結果
    await inventoryPage.verifyItemInCart('sauce-labs-backpack', false);
    await inventoryPage.verifyCartBadgeCount('0');
  });

  test('3.4 カートページの表示', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');

    // 手順
    await inventoryPage.goToCart();

    // 期待結果
    await cartPage.verifyOnCartPage();
    await cartPage.verifyCartItemCount(1);
    await cartPage.verifyCartItem('Sauce Labs Backpack', '$29.99');
  });

  test('3.5 カートページから商品を削除', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.verifyCartItemCount(1);

    // 手順
    await cartPage.removeItemFromCart('sauce-labs-backpack');

    // 期待結果
    await cartPage.verifyCartItemCount(0);
    await inventoryPage.verifyCartBadgeCount('0');
  });

  test('3.6 空のカート表示', async ({ page }) => {
    // 手順
    await inventoryPage.goToCart();

    // 期待結果
    await cartPage.verifyEmptyCart();
  });

  test('3.7 カートから商品一覧に戻る', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();

    // 手順
    await cartPage.continueShopping();

    // 期待結果
    await inventoryPage.verifyOnInventoryPage();
  });

  test('3.8 商品詳細ページからカートに追加', async ({ page }) => {
    // 手順
    await inventoryPage.clickProductName('Sauce Labs Fleece Jacket');
    await productDetailPage.verifyOnProductDetailPage();
    await productDetailPage.addToCart();

    // 期待結果
    await productDetailPage.verifyRemoveButtonVisible();
    await inventoryPage.verifyCartBadgeCount('1');
  });

  test('3.9 商品詳細ページからカートから削除', async ({ page }) => {
    // 前提条件
    await inventoryPage.clickProductName('Sauce Labs Onesie');
    await productDetailPage.verifyOnProductDetailPage();
    await productDetailPage.addToCart();
    await productDetailPage.verifyRemoveButtonVisible();

    // 手順
    await productDetailPage.removeFromCart();

    // 期待結果
    await productDetailPage.verifyAddToCartButtonVisible();
    await inventoryPage.verifyCartBadgeCount('0');
  });

  test('3.10 複数商品のカート内容確認', async ({ page }) => {
    // 手順
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.addItemToCart('sauce-labs-onesie');
    await inventoryPage.goToCart();

    // 期待結果
    await cartPage.verifyCartItemCount(3);
    await cartPage.verifyCartItem('Sauce Labs Backpack', '$29.99');
    await cartPage.verifyCartItem('Sauce Labs Bike Light', '$9.99');
    await cartPage.verifyCartItem('Sauce Labs Onesie', '$7.99');
  });
});