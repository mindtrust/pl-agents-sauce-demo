import { Page, Locator, expect } from '@playwright/test';

export class CheckoutCompletePage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly thankYouHeader: Locator;
  readonly orderDispatchedText: Locator;
  readonly backHomeButton: Locator;
  readonly ponyExpressImage: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByText('Checkout: Complete!');
    this.thankYouHeader = page.getByText('Thank you for your order!');
    this.orderDispatchedText = page.getByText('Your order has been dispatched');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
    this.ponyExpressImage = page.getByAltText('Pony Express');
  }

  async verifyOnCheckoutCompletePage() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');
  }

  async verifyOrderComplete() {
    await expect(this.thankYouHeader).toBeVisible();
    await expect(this.orderDispatchedText).toBeVisible();
    await expect(this.backHomeButton).toBeVisible();
    await expect(this.ponyExpressImage).toBeVisible();
  }

  async goBackHome() {
    await this.backHomeButton.click();
  }
}