import { Download, expect, Locator, Page } from '@playwright/test';

export class TransactionHistoryComponent {
    private readonly page: Page;
    private readonly transactionTable: Locator;
    private readonly filterByKeywordInput: Locator;
    private readonly dateColumnHeader: Locator;
    private readonly transactionAmountColumnHeader: Locator;
    private readonly balanceColumnHeader: Locator;
    private readonly descriptionColumnHeader: Locator;
    private readonly disputeTransactionLink: Locator;
    private readonly transferMoneyLink: Locator;
    private readonly downloadStatementControl: Locator;
    private readonly downloadTransactionsControl: Locator;

    constructor(page: Page) {
        this.page = page;
        this.transactionTable = page.getByRole('table');
        this.filterByKeywordInput = page.getByRole('textbox', { name: 'Filter By Keyword' });
        this.dateColumnHeader = page.getByRole('columnheader', { name: 'Date' });
        this.transactionAmountColumnHeader = page.getByRole('columnheader', { name: 'Transaction Amount' });
        this.balanceColumnHeader = page.getByRole('columnheader', { name: 'Balance' });
        this.descriptionColumnHeader = page.getByRole('columnheader', { name: 'Description' });
        this.disputeTransactionLink = page.getByRole('link', { name: 'Dispute Transaction' });
        this.transferMoneyLink = page.getByRole('link', { name: 'Transfer Money' });
        this.downloadStatementControl = page.getByText('Download Statement');
        this.downloadTransactionsControl = page.getByText('Download Transactions');
    }

    async verifyLoaded(): Promise<void> {
        await expect(this.transactionTable).toBeVisible();
    }

    async verifyTableColumns(): Promise<void> {
        await expect(this.dateColumnHeader).toBeVisible();
        await expect(this.transactionAmountColumnHeader).toBeVisible();
        await expect(this.balanceColumnHeader).toBeVisible();
        await expect(this.descriptionColumnHeader).toBeVisible();
    }

    async verifyControlsDisplayed(): Promise<void> {
        await expect(this.filterByKeywordInput).toBeVisible();
        await expect(this.filterByKeywordInput).toBeEnabled();
        await expect(this.disputeTransactionLink).toBeVisible();
        await expect(this.transferMoneyLink).toBeVisible();
        await expect(this.downloadStatementControl).toBeVisible();
        await expect(this.downloadTransactionsControl).toBeVisible();
    }

    async clickTransferMoney(): Promise<void> {
        await this.transferMoneyLink.click();
    }

    async clickDisputeTransaction(): Promise<void> {
        await this.disputeTransactionLink.click();
    }

    async downloadStatement(): Promise<Download> {
        const download = this.page.waitForEvent('download', { timeout: 5_000 });
        await this.downloadStatementControl.click();
        return download;
    }

    async downloadTransactions(): Promise<Download> {
        const download = this.page.waitForEvent('download');
        await this.downloadTransactionsControl.click();
        return download;
    }

    async verifyTransactionHistoryContainsTransactionData(): Promise<void> {
        const cellValues = await this.getFirstTransactionCellValues();

        expect(cellValues, 'A transaction row should contain date, amount, balance, and description').toHaveLength(4);
        for (const value of cellValues) {
            expect(value.trim(), 'Each displayed transaction field should contain a value').not.toBe('');
        }
    }

    async getTransactionCount(): Promise<number> {
        const rowCount = await this.getTransactionRows().count();
        return Math.max(0, rowCount - 1);
    }

    async verifyTransferToTransaction(
        expectedDate: string,
        formattedAmount: string,
        expectedBalance: string,
        accountId: string
    ): Promise<void> {
        const expectedRow = [
            expectedDate,
            formattedAmount,
            expectedBalance,
            `Transfer to Account: ${accountId}`,
        ];

        await expect.poll(
            async () => {
                const transactionRows = await this.getTransactionRowValues();
                return transactionRows
                    .map((row) => row.map((value) => value.trim()))
                    .some((row) => JSON.stringify(row) === JSON.stringify(expectedRow));
            },
            { message: 'Transaction history should display the completed transfer-to entry', timeout: 10_000 }
        ).toBe(true);
    }

    async verifyTransferFromTransaction(
        expectedDate: string,
        formattedAmount: string,
        expectedBalance: string,
        accountId: string
    ): Promise<void> {
        const expectedRow = [
            expectedDate,
            formattedAmount,
            expectedBalance,
            `Transfer from Account: ${accountId}`,
        ];

        await expect.poll(
            async () => {
                const transactionRows = await this.getTransactionRowValues();
                return transactionRows
                    .map((row) => row.map((value) => value.trim()))
                    .some((row) => JSON.stringify(row) === JSON.stringify(expectedRow));
            },
            { message: 'Transaction history should display the completed transfer-from entry', timeout: 10_000 }
        ).toBe(true);
    }

    private async getTransactionRowValues(): Promise<string[][]> {
        const transactionRows = this.getTransactionRows();
        const rowCount = await transactionRows.count();

        return Promise.all(
            Array.from({ length: Math.max(0, rowCount - 1) }, (_, index) =>
                transactionRows.nth(index + 1).getByRole('cell').allInnerTexts()
            )
        );
    }

    async getDistinctKeywordFromFirstTransaction(): Promise<string> {
        const transactionRows = this.getTransactionRows();
        const rowCount = await transactionRows.count();
        const descriptions = await Promise.all(
            Array.from({ length: rowCount - 1 }, (_, index) =>
                transactionRows.nth(index + 1).getByRole('cell').nth(3).innerText()
            )
        );
        const firstDescription = descriptions[0]?.trim() ?? '';
        const keywords = firstDescription.match(/[A-Za-z]{3,}/g) ?? [];
        const distinctKeyword = keywords.find((keyword) =>
            descriptions.slice(1).every((description) => !description.toLowerCase().includes(keyword.toLowerCase()))
        );

        expect(distinctKeyword, 'The first transaction should contain a non-identifier keyword distinct from other transactions').toBeTruthy();
        return distinctKeyword as string;
    }

    async filterByKeyword(keyword: string): Promise<void> {
        await this.filterByKeywordInput.fill(keyword);
        await expect(this.filterByKeywordInput).toHaveValue(keyword);
    }

    async verifyFilteredTransactionsContain(keyword: string): Promise<void> {
        const transactionRows = this.getTransactionRows();
        const rowCount = await transactionRows.count();

        expect(rowCount, 'Filtered transaction history should contain at least one transaction row').toBeGreaterThan(1);

        const firstDescription = transactionRows.nth(1).getByRole('cell').nth(3);

        await expect(firstDescription).toContainText(keyword);

        for (let index = 1; index < rowCount; index++) {
            await expect(transactionRows.nth(index).getByRole('cell').nth(3)).toContainText(keyword);
        }
    }

    private getTransactionRows(): Locator {
        return this.transactionTable.getByRole('row');
    }

    private async getFirstTransactionCellValues(): Promise<string[]> {
        const transactionRows = this.getTransactionRows();
        const rowCount = await transactionRows.count();

        expect(rowCount, 'Transaction history should contain at least one transaction row').toBeGreaterThan(1);

        const firstTransactionRow = transactionRows.nth(1);
        await expect(firstTransactionRow).toBeVisible();
        return firstTransactionRow.getByRole('cell').allInnerTexts();
    }
}
