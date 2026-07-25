import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { routes } from "../utils/TestData";


export class AccountsPage extends BasePage {

    private readonly welcomeTitle: Locator;
    private readonly accountSummaryText: Locator;
    private readonly accountCard: Locator;
    private readonly checkingAccountLink: Locator;
    private readonly accountBalance: Locator;
    private readonly applyAccountButton: Locator;
    private readonly transferFundsButton: Locator;


    constructor(page: Page) {
        super(page);

        this.welcomeTitle = page.getByRole('heading', {name: 'Welcome!'});
        this.accountSummaryText = page.getByText('Here is your account summary:');
        this.accountCard = page.locator('.account-card');
        this.checkingAccountLink = this.accountCard.locator('a');
        this.accountBalance = this.accountCard.getByText(/Account Balance:/);
        this.applyAccountButton = page.getByText('Apply For New Account');
        this.transferFundsButton = page.getByRole('link', {name: /Transfer Funds/});
    }


    async verifyPageLoaded(): Promise<void> {

        await expect(this.page).toHaveURL(routes.account);
        await expect(this.welcomeTitle).toBeVisible();
        await expect(this.accountSummaryText).toBeVisible();

    }


    async verifyAccountOverviewLoaded(): Promise<void> {
        await this.verifyPageLoaded();
        await expect(this.accountCard).toBeVisible();
        await expect(this.accountBalance).toBeVisible();

    }


    async openCheckingAccount(): Promise<void> {
        await this.checkingAccountLink.click();

    }


    async clickApplyForNewAccount(): Promise<void> {
        await this.applyAccountButton.click();

    }


    async clickTransferFunds(): Promise<void> {
        await this.transferFundsButton.click();
    }
}