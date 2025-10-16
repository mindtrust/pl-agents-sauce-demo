import { Page, Locator, expect } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly menuButton: Locator;
  readonly cartIcon: Locator;
  readonly cartBadge: Locator;
  readonly pageTitle: Locator;
  readonly sortDropdown: Locator;
  readonly inventoryItems: Locator;
  
  constructor(page: Page) {
    this.page = page;
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.cartIcon = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.pageTitle = page.getByText('Products');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
  }

  async verifyOnInventoryPage() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.page).toHaveURL('https://www.saucedemo.com/inventory.html');
  }

  async verifyProductCount(expectedCount: number) {
    await expect(this.inventoryItems).toHaveCount(expectedCount);
  }

  async addItemToCart(productName: string) {
    const sanitizedName = productName.toLowerCase().replace(/ /g, '-');
    await this.page.locator(`[data-test="add-to-cart-${sanitizedName}"]`).click();
  }

  async removeItemFromCart(productName: string) {
    const sanitizedName = productName.toLowerCase().replace(/ /g, '-');
    await this.page.locator(`[data-test="remove-${sanitizedName}"]`).click();
  }

  async verifyItemInCart(productName: string, isInCart: boolean) {
    const sanitizedName = productName.toLowerCase().replace(/ /g, '-');
    if (isInCart) {
      await expect(this.page.locator(`[data-test="remove-${sanitizedName}"]`)).toBeVisible();
    } else {
      await expect(this.page.locator(`[data-test="add-to-cart-${sanitizedName}"]`)).toBeVisible();
    }
  }

  async verifyCartBadgeCount(count: string) {
    if (count === '0') {
      await expect(this.cartBadge).not.toBeVisible();
    } else {
      await expect(this.cartBadge).toHaveText(count);
    }
  }

  async sortProducts(sortOption: string) {
    await this.sortDropdown.selectOption(sortOption);
  }

  async getFirstProductName(): Promise<string> {
    return await this.page.locator('[data-test="inventory-item-name"]').first().textContent() || '';
  }

  async getFirstProductPrice(): Promise<string> {
    return await this.page.locator('[data-test="inventory-item-price"]').first().textContent() || '';
  }

  async clickProductName(productName: string) {
    await this.page.locator(`[data-test="inventory-item-name"]`).filter({ hasText: productName }).click();
  }

  async clickProductImage(productName: string) {
    const productContainer = this.page.locator('[data-test="inventory-item"]').filter({ 
      hasText: productName 
    });
    await productContainer.locator('img').click();
  }

  async goToCart() {
    await this.cartIcon.click();
  }

  async openMenu() {
    await this.menuButton.click();
  }
}