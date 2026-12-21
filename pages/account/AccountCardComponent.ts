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
        await expect(this.accountCards.nth(1), 'Expected at least two accounts').toBeVisible();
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
            await expect(balanceLocator).toHaveText(/^\s*Account Balance:\s*-?\$\d{1,3}(?:,\d{3})*\.\d{2}\s*$/);
        }
    }

    async verifyAccountWithNicknameDisplayed(nickname: string): Promise<void> {
        const accountCard = this.accountCards.filter({ hasText: nickname });

        await expect(accountCard, `The new account '${nickname}' should be visible in the account overview.`).toHaveCount(1);
        await expect(accountCard.getByRole('link', { name: nickname, exact: true })).toBeVisible();
    }

    async openFirstAccount(): Promise<void> {
        await this.accountCards.first().locator('a').first().click({ noWaitAfter: true });
    }

    async openAccountByName(accountName: string): Promise<void> {
        await this.accountCards
            .filter({ hasText: accountName })
            .getByRole('link', { name: accountName, exact: true })
            .click({ noWaitAfter: true });
    }

    async getCheckingAccountName(): Promise<string> {
        return await this.getFirstAccountName();
    }

    async getCheckingAccountBalance(): Promise<string> {
        return await this.getFirstAccountBalance();
    }

    async getFirstAccountName(): Promise<string> {
        return await this.getAccountName(0);
    }

    async getFirstAccountBalance(): Promise<string> {
        return await this.getAccountBalance(0);
    }

    private async getAccountName(index: number): Promise<string> {
        const accountName = await this.accountCards.nth(index).locator('a').first().innerText();
        return accountName.trim();
    }

    private async getAccountBalance(index: number): Promise<string> {
        const balanceText = await this.accountCards.nth(index).getByText(/Account Balance:/).innerText();
        return balanceText.replace(/Account Balance:\s*/i, '').trim();
    }
}
