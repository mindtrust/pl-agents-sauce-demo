import { Page, Locator, expect } from '@playwright/test';

export class CheckoutStepTwoPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly paymentInfo: Locator;
  readonly shippingInfo: Locator;
  readonly cancelButton: Locator;
  readonly finishButton: Locator;
  readonly summaryInfo: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByText('Checkout: Overview');
    this.itemTotal = page.locator('[data-test="subtotal-label"]');
    this.tax = page.locator('[data-test="tax-label"]');
    this.total = page.locator('[data-test="total-label"]');
    this.paymentInfo = page.locator('[data-test="payment-info-value"]');
    this.shippingInfo = page.locator('[data-test="shipping-info-value"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.summaryInfo = page.locator('[data-test="checkout-summary-container"]');
  }

  async verifyOnCheckoutStepTwo() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');
  }

  async verifyOrderSummary() {
    await expect(this.summaryInfo).toBeVisible();
    await expect(this.itemTotal).toBeVisible();
    await expect(this.tax).toBeVisible();
    await expect(this.total).toBeVisible();
    await expect(this.paymentInfo).toBeVisible();
    await expect(this.shippingInfo).toBeVisible();
  }

  async verifyPaymentInfo(expectedPaymentInfo: string) {
    await expect(this.paymentInfo).toContainText(expectedPaymentInfo);
  }

  async verifyShippingInfo(expectedShippingInfo: string) {
    await expect(this.shippingInfo).toContainText(expectedShippingInfo);
  }

  async verifyTotalAmount(expectedTotal: string) {
    await expect(this.total).toContainText(expectedTotal);
  }

  async finishOrder() {
    await this.finishButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }
}