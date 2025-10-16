import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutStepOnePage } from '../pages/CheckoutStepOnePage';
import { CheckoutStepTwoPage } from '../pages/CheckoutStepTwoPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';

test.describe('チェックアウトフロー', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;
  let checkoutStepOnePage: CheckoutStepOnePage;
  let checkoutStepTwoPage: CheckoutStepTwoPage;
  let checkoutCompletePage: CheckoutCompletePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    checkoutStepOnePage = new CheckoutStepOnePage(page);
    checkoutStepTwoPage = new CheckoutStepTwoPage(page);
    checkoutCompletePage = new CheckoutCompletePage(page);
    
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
  });

  test('4.1 チェックアウト開始', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.verifyOnCartPage();

    // 手順
    await cartPage.proceedToCheckout();

    // 期待結果
    await checkoutStepOnePage.verifyOnCheckoutStepOne();
  });

  test('4.2 配送情報の入力（正常系）', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.verifyOnCheckoutStepOne();

    // 手順
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
    await checkoutStepOnePage.continue();

    // 期待結果
    await checkoutStepTwoPage.verifyOnCheckoutStepTwo();
    await checkoutStepTwoPage.verifyOrderSummary();
  });

  test('4.3 配送情報の入力（必須フィールド未入力）', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.verifyOnCheckoutStepOne();

    // 手順
    await checkoutStepOnePage.continue();

    // 期待結果
    await checkoutStepOnePage.verifyErrorMessage('First Name is required');
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
  });

  test('4.4 注文確認', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
    await checkoutStepOnePage.continue();
    await checkoutStepTwoPage.verifyOnCheckoutStepTwo();

    // 手順 & 期待結果
    await checkoutStepTwoPage.verifyOrderSummary();
    await checkoutStepTwoPage.verifyPaymentInfo('SauceCard #31337');
    await checkoutStepTwoPage.verifyShippingInfo('Free Pony Express Delivery!');
    await checkoutStepTwoPage.verifyTotalAmount('Total: $32.39');
  });

  test('4.5 注文完了', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
    await checkoutStepOnePage.continue();
    await checkoutStepTwoPage.verifyOnCheckoutStepTwo();

    // 手順
    await checkoutStepTwoPage.finishOrder();

    // 期待結果
    await checkoutCompletePage.verifyOnCheckoutCompletePage();
    await checkoutCompletePage.verifyOrderComplete();
  });

  test('4.6 注文完了後のホーム復帰', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
    await checkoutStepOnePage.continue();
    await checkoutStepTwoPage.finishOrder();
    await checkoutCompletePage.verifyOnCheckoutCompletePage();

    // 手順
    await checkoutCompletePage.goBackHome();

    // 期待結果
    await inventoryPage.verifyOnInventoryPage();
    await inventoryPage.verifyCartBadgeCount('0');
  });

  test('4.7 チェックアウトステップ1からキャンセル', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.verifyOnCheckoutStepOne();

    // 手順
    await checkoutStepOnePage.cancel();

    // 期待結果
    await cartPage.verifyOnCartPage();
    await cartPage.verifyCartItemCount(1);
  });

  test('4.8 チェックアウトステップ2からキャンセル', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
    await checkoutStepOnePage.continue();
    await checkoutStepTwoPage.verifyOnCheckoutStepTwo();

    // 手順
    await checkoutStepTwoPage.cancel();

    // 期待結果
    await inventoryPage.verifyOnInventoryPage();
  });

  test('4.9 複数商品のチェックアウト', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.addItemToCart('sauce-labs-bike-light');
    await inventoryPage.addItemToCart('sauce-labs-bolt-t-shirt');
    await inventoryPage.goToCart();
    await cartPage.verifyCartItemCount(3);

    // 手順
    await cartPage.proceedToCheckout();
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '12345');
    await checkoutStepOnePage.continue();
    await checkoutStepTwoPage.verifyOnCheckoutStepTwo();
    await checkoutStepTwoPage.finishOrder();

    // 期待結果
    await checkoutCompletePage.verifyOnCheckoutCompletePage();
    await checkoutCompletePage.verifyOrderComplete();
  });

  test('4.10 First Nameのみ未入力', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    // 手順
    await checkoutStepOnePage.fillCheckoutInfo('', 'User', '12345');
    await checkoutStepOnePage.continue();

    // 期待結果
    await checkoutStepOnePage.verifyErrorMessage('First Name is required');
  });

  test('4.11 Last Nameのみ未入力', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    // 手順
    await checkoutStepOnePage.fillCheckoutInfo('Test', '', '12345');
    await checkoutStepOnePage.continue();

    // 期待結果
    await checkoutStepOnePage.verifyErrorMessage('Last Name is required');
  });

  test('4.12 Postal Codeのみ未入力', async ({ page }) => {
    // 前提条件
    await inventoryPage.addItemToCart('sauce-labs-backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    // 手順
    await checkoutStepOnePage.fillCheckoutInfo('Test', 'User', '');
    await checkoutStepOnePage.continue();

    // 期待結果
    await checkoutStepOnePage.verifyErrorMessage('Postal Code is required');
  });
});