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
        await this.readRows();
        const [download] = await Promise.all([
            // The PDF may download from a popup rather than the account page.
            this.page.context().waitForEvent('download', { timeout: 10_000 }),
            this.downloadStatementControl.click(),
        ]);
        return download;
    }

    async downloadTransactions(): Promise<Download> {
        await this.readRows();
        const [download] = await Promise.all([
            this.page.waitForEvent('download', { timeout: 10_000 }),
            this.downloadTransactionsControl.click(),
        ]);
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
        return this.dataRows.count();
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

    private get dataRows(): Locator {
        return this.transactionTable.getByRole('row').filter({ has: this.page.getByRole('cell') });
    }

    private async getTransactionRowValues(): Promise<string[][]> {
        return this.dataRows.evaluateAll(rows =>
            rows.map(row => Array.from(row.querySelectorAll('td'), cell => cell.innerText.trim()))
        );
    }

    async readRows(): Promise<string[][]> {
        await expect(this.dataRows.first(), 'Expected a populated transaction history').toBeVisible();
        return this.getTransactionRowValues();
    }

    async getKeywordFromFirstTransaction(): Promise<string> {
        const descriptions = (await this.readRows()).map(row => row[3]?.toLowerCase() ?? '');
        const words = descriptions[0]?.match(/[a-z]{2,}/g) ?? [];
        // Repeated transfers can share a description. Prefer a word that excludes other rows.
        const keyword = words.find(word => descriptions.some(text => !text.includes(word))) ?? words[0];
        if (!keyword) throw new Error('Expected a searchable word in the first transaction description.');
        return keyword;
    }

    async filterByKeyword(keyword: string): Promise<void> {
        // UiBank applies its filter on keyup, including when clearing the input.
        await this.filterByKeywordInput.fill(keyword);
        await this.filterByKeywordInput.press('End');
        await expect(this.filterByKeywordInput).toHaveValue(keyword);
    }

    async verifyFilteredTransactionsContain(keyword: string): Promise<void> {
        await expect.poll(async () => {
            const rows = await this.getTransactionRowValues();
            return rows.length > 0 && rows.every(row => row[3]?.toLowerCase().includes(keyword));
        }, { message: 'Every visible description should include the filter keyword' }).toBe(true);
    }

    async verifyEmptyResults(): Promise<void> {
        await expect(this.dataRows).toHaveCount(0);
        await expect(this.page.getByText('0 of 0', { exact: true })).toBeVisible();
        await expect(this.page.getByRole('button', { name: 'Next page' })).toBeDisabled();
        await expect(this.page.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    }

    async verifyRowsMatch(expected: string[][]): Promise<void> {
        await expect(this.dataRows).toHaveCount(expected.length);
        await expect.poll(async () =>
            JSON.stringify(await this.getTransactionRowValues()) === JSON.stringify(expected),
            { message: 'The transaction rows and their order should match the original page' }
        ).toBe(true);
    }

    async verifyDisplayedValues(): Promise<void> {
        const usd = /^-?\$\d{1,3}(?:,\d{3})*\.\d{2}$/;
        const rows = await this.readRows();
        expect(rows.length).toBeGreaterThan(0);
        for (const [index, [date, amount, balance, description]] of rows.entries()) {
            const label = 'Transaction row ' + (index + 1);
            this.parseDate(date, label);
            expect(usd.test(amount ?? ''), label + ' should have a USD amount').toBe(true);
            expect(usd.test(balance ?? ''), label + ' should have a USD balance').toBe(true);
            expect(Boolean(description), label + ' should have a description').toBe(true);
        }
    }

    private parseDate(value: string | undefined, label: string): number {
        if (!value || !/^\d{2}\/\d{2}\/\d{2}$/.test(value)) {
            throw new Error(label + ' should have an MM/DD/YY date');
        }
        const [month = 0, day = 0, year = 0] = value.split('/').map(Number);
        const date = new Date(Date.UTC(2000 + year, month - 1, day));
        expect(date.getUTCMonth() + 1 === month && date.getUTCDate() === day,
            label + ' should have a valid calendar date').toBe(true);
        return date.getTime();
    }

    async sortAndVerifyDates(direction: 'ascending' | 'descending'): Promise<void> {
        await expect(this.dataRows.nth(1)).toBeVisible();
        await this.dateColumnHeader.getByRole('button', { name: 'Date' }).click();
        await expect(this.dateColumnHeader).toHaveAttribute('aria-sort', direction);
        const rows = await this.readRows();
        const dates = rows.map((row, i) => this.parseDate(row[0], 'Row ' + (i + 1)));
        expect(dates.length).toBeGreaterThan(1);
        const sorted = [...dates].sort((a, b) => direction === 'ascending' ? a - b : b - a);
        expect(dates, 'Transaction dates should be ' + direction).toEqual(sorted);
    }

    async useFiveRowPages(): Promise<string[][]> {
        const original = await this.readRows();
        expect(original.length, 'Pagination requires at least six transactions').toBeGreaterThan(5);
        await this.page.getByRole('combobox', { name: /Items per page/ }).click();
        await this.page.getByRole('option', { name: '5', exact: true }).click();
        await expect(this.page.getByRole('button', { name: 'Previous page' })).toBeDisabled();
        await this.verifyRowsMatch(original.slice(0, 5));
        return original;
    }

    async changePage(direction: 'Next' | 'Previous', original: string[][]): Promise<void> {
        await this.page.getByRole('button', { name: direction + ' page', exact: true }).click();
        const start = direction === 'Next' ? 5 : 0;
        await this.verifyRowsMatch(original.slice(start, start + 5));
        const previous = this.page.getByRole('button', { name: 'Previous page' });
        if (start === 0) await expect(previous).toBeDisabled();
        else await expect(previous).toBeEnabled();
    }

    private async getFirstTransactionCellValues(): Promise<string[]> {
        const firstTransactionRow = this.dataRows.first();
        await expect(firstTransactionRow, 'Expected a populated transaction history').toBeVisible();
        return firstTransactionRow.getByRole('cell').allInnerTexts();
    }
}
