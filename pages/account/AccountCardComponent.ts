// pages/components/AccountCardsComponent.ts
import { Locator, Page, expect } from "@playwright/test";

export class AccountCardsComponent {
    private readonly page: Page;
    private readonly accountCards: Locator;

    constructor(page: Page) {
        this.page = page;
        this.accountCards = page.locator('.account-card');
    }

    async verifyCheckingAccountDisplayed(): Promise<void> {
        await expect(this.accountCards.first()).toBeVisible();
    }

    async verifySavingsAccountDisplayed(): Promise<void> {
        await expect(this.accountCards.last()).toBeVisible();
    }

    async verifyAccountCardsClickable(): Promise<void> {
        const count = await this.accountCards.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const cardLink = this.accountCards.nth(i).locator('a');
            await expect(cardLink).toBeVisible();
            await expect(cardLink).toBeEnabled();
        }
    }

    async verifyAccountBalanceDisplayed(): Promise<void> {
        const count = await this.accountCards.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            const balanceLocator = this.accountCards.nth(i).getByText(/Account Balance:/);
            await expect(balanceLocator).toBeVisible();
        }
    }
}