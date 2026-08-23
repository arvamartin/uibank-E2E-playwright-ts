import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { routes } from "../../utils/TestData";

export class AccountDetailsPage extends BasePage {
    private readonly pageTitle: Locator;
    private readonly accountBalanceLabel: Locator;
    private readonly transferMoneyLink: Locator;
    private readonly transactionsSection: Locator;
    private readonly filterByKeywordInput: Locator;
    private readonly dateColumnHeader: Locator;
    private readonly transactionAmountColumnHeader: Locator;
    private readonly balanceColumnHeader: Locator;
    private readonly descriptionColumnHeader: Locator;
    private readonly disputeTransactionLink: Locator;
    private readonly downloadStatementButton: Locator;
    private readonly downloadTransactionsButton: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByRole('heading', { name: /Transaction History/i });
        this.accountBalanceLabel = page.getByText('Current Account Balance:');
        this.transferMoneyLink = page.getByRole('link', { name: 'Transfer Money' });
        this.transactionsSection = page.getByRole('table');
        this.filterByKeywordInput = page.getByRole('textbox', { name: 'Filter By Keyword' });
        this.dateColumnHeader = page.getByRole('columnheader', { name: 'Date' });
        this.transactionAmountColumnHeader = page.getByRole('columnheader', { name: 'Transaction Amount' });
        this.balanceColumnHeader = page.getByRole('columnheader', { name: 'Balance' });
        this.descriptionColumnHeader = page.getByRole('columnheader', { name: 'Description' });
        this.disputeTransactionLink = page.getByRole('link', { name: 'Dispute Transaction' });
        this.downloadStatementButton = page.getByText('Download Statement');
        this.downloadTransactionsButton = page.getByText('Download Transactions');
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
        await expect(this.page.getByText(accountBalance, { exact: false })).toBeVisible();
    }

    async verifyTransactionsSectionDisplayed(): Promise<void> {
        await expect(this.transactionsSection).toBeVisible();
    }

    async verifyTransactionTableDisplayed(): Promise<void> {
        await expect(this.dateColumnHeader).toBeVisible();
        await expect(this.transactionAmountColumnHeader).toBeVisible();
        await expect(this.balanceColumnHeader).toBeVisible();
        await expect(this.descriptionColumnHeader).toBeVisible();
    }

    async verifyTransactionActionsDisplayed(): Promise<void> {
        await expect(this.disputeTransactionLink).toBeVisible();
        await expect(this.transferMoneyLink).toBeVisible();
        await expect(this.downloadStatementButton).toBeVisible();
        await expect(this.downloadTransactionsButton).toBeVisible();
    }

    async verifyFilterByKeywordDisplayed(): Promise<void> {
        await expect(this.filterByKeywordInput).toBeVisible();
        await expect(this.filterByKeywordInput).toBeEnabled();
    }

    async clickTransferMoney(): Promise<void> {
        await this.transferMoneyLink.click();
    }
}
