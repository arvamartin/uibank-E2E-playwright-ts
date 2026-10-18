import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { routes } from "../../utils/TestData";

export class AccountDetailsPage extends BasePage {
    private readonly pageTitle: Locator;
    private readonly accountBalanceLabel: Locator;
    private readonly accountBalanceValue: Locator;
    private readonly transferMoneyLink: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByRole('heading', { name: /Transaction History/i });
        this.accountBalanceLabel = page.getByText('Current Account Balance:');
        this.accountBalanceValue = this.accountBalanceLabel.locator('../..').locator('h4');
        this.transferMoneyLink = page.getByRole('link', { name: 'Transfer Money' });
    }

    async verifyPageLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(new RegExp(`${routes.account}/account-details/.+`));
        await expect(this.pageTitle).toBeVisible();
        await expect(this.accountBalanceLabel).toBeVisible();
    }

    async verifyAccountName(accountName: string): Promise<void> {
        await expect(this.pageTitle).toContainText(accountName);
    }

    async verifyAccountBalance(accountBalance: string): Promise<void> {
        await expect(this.accountBalanceValue).toHaveText(accountBalance);
    }

    async clickTransferMoney(): Promise<void> {
        await this.transferMoneyLink.click();
    }
}
