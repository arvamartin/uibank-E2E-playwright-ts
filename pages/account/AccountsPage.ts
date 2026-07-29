// pages/AccountsPage.ts
import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { routes } from "../../utils/TestData";
import { AccountCardsComponent } from "./AccountCardComponent";

export class AccountsPage extends BasePage {
    private readonly welcomeTitle: Locator;
    private readonly accountSummaryText: Locator;
    private readonly checkingAccountLink: Locator;
    private readonly applyAccountButton: Locator;
    private readonly transferFundsButton: Locator;
    
    readonly cards: AccountCardsComponent;

    constructor(page: Page) {
        super(page);
        this.welcomeTitle = page.getByRole('heading', { name: 'Welcome!' });
        this.accountSummaryText = page.getByText('Here is your account summary:');
        this.checkingAccountLink = page.locator('text=Checking Account'); 
        this.applyAccountButton = page.locator('text=Apply For New Account');
        this.transferFundsButton = page.locator('text=Transfer Funds');

        this.cards = new AccountCardsComponent(page);
    }

    async verifyPageLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(routes.account);
        await expect(this.welcomeTitle).toBeVisible();
        await expect(this.accountSummaryText).toBeVisible();
    }

    async verifyAccountOverviewLoaded(): Promise<void> {
        await this.verifyPageLoaded();
        await this.cards.verifyCheckingAccountDisplayed(); 
    }

    async openCheckingAccount(): Promise<void> {
        await this.checkingAccountLink.first().click();
    }

    async clickApplyForNewAccount(): Promise<void> {
        await this.applyAccountButton.click();
    }

    async clickTransferFunds(): Promise<void> {
        await this.transferFundsButton.click();
    }
}