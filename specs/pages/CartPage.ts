import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByText('Your Cart');
    this.cartItems = page.locator('[data-test="cart-list"] [data-test="inventory-item"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async verifyOnCartPage() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.page).toHaveURL('https://www.saucedemo.com/cart.html');
  }

  async verifyCartItemCount(expectedCount: number) {
    if (expectedCount === 0) {
      await expect(this.cartItems).toHaveCount(0);
    } else {
      await expect(this.cartItems).toHaveCount(expectedCount);
    }
  }

  async verifyCartItem(productName: string, price: string, quantity: string = '1') {
    const cartItem = this.page.locator('[data-test="inventory-item"]').filter({ hasText: productName });
    await expect(cartItem).toBeVisible();
    await expect(cartItem.locator('[data-test="inventory-item-price"]')).toContainText(price);
    await expect(cartItem.locator('[data-test="item-quantity"]')).toHaveText(quantity);
  }

  async removeItemFromCart(productName: string) {
    const sanitizedName = productName.toLowerCase().replace(/ /g, '-');
    await this.page.locator(`[data-test="remove-${sanitizedName}"]`).click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
  }

  async verifyEmptyCart() {
    await this.verifyCartItemCount(0);
    await expect(this.continueShoppingButton).toBeVisible();
  }
}