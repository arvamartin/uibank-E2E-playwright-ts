import path from 'node:path';
import { test } from '../fixtures';
import { AuthHelper } from '../../utils/api/AuthHelper';
import { DownloadUtil } from '../../utils/DownloadUtil';
import { verifyTransactionCsv } from '../../utils/TransactionExport';
import { routes, transactionFilters, users } from '../../utils/TestData';

test.describe('@accounts @transactions Transaction History', () => {
    test.beforeEach(async ({ page, request, accountsPage, accountDetailsPage }) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.account);
        await accountsPage.openCheckingAccount();
        await accountDetailsPage.verifyPageLoaded();
    });

    test('@smoke @regression loads a populated transaction history for the selected account', async ({ transactionHistoryComponent }) => {
        await test.step('Verify transaction history is available', async () => {
            await transactionHistoryComponent.verifyLoaded();
            await transactionHistoryComponent.verifyTransactionHistoryContainsTransactionData();
        });
    });

    test('@regression displays the transaction history controls and opens Transfer Money', async ({ transactionHistoryComponent, accountDetailsPage }) => {
        await test.step('Verify table columns and transaction-history controls', async () => {
            await transactionHistoryComponent.verifyLoaded();
            await transactionHistoryComponent.verifyTableColumns();
            await transactionHistoryComponent.verifyControlsDisplayed();
        });

        await test.step('Open Transfer Money from transaction history', async () => {
            await transactionHistoryComponent.clickTransferMoney();
        });

        await test.step('Verify the Transfer Money route', async () => {
            await accountDetailsPage.verifyUrl(routes.transferMoney);
        });
    });

    test('@regression shows dispute maintenance and returns to the same account history', async ({
        page, accountDetailsPage, accountMaintenancePage, transactionHistoryComponent: history,
    }) => {
        const accountDetailsUrl = page.url();
        const originalRows = await test.step('Capture the selected account history', () => history.readRows());

        await test.step('Open Dispute Transaction and verify the maintenance message', async () => {
            await history.clickDisputeTransaction();
            await accountMaintenancePage.verifyScheduledMaintenance();
        });

        await test.step('Use the maintenance page back control to restore the same account and rows', async () => {
            await accountMaintenancePage.goBack();
            await accountDetailsPage.verifyUrl(accountDetailsUrl);
            await accountDetailsPage.verifyPageLoaded();
            await history.verifyRowsMatch(originalRows);
        });
    });

    test('@regression downloads the account statement', async ({ transactionHistoryComponent }, testInfo) => {
        const exportsDirectory = path.join(testInfo.outputDir, 'account-statement-export');

        await test.step('Download and verify the account statement', async () => {
            const statementDownload = await transactionHistoryComponent.downloadStatement();
            const filePath = await DownloadUtil.saveAndVerify(statementDownload, exportsDirectory, 'statement.pdf');
            await DownloadUtil.verifyPdf(filePath);
        });
    });

    test.describe('Transaction export', () => {
        const timeZone = 'UTC';
        test.use({ timezoneId: timeZone });

        test('@regression exports CSV data that match the visible transaction history', async ({
            transactionHistoryComponent: history,
        }, testInfo) => {
            const displayedRows = await test.step('Capture the visible transaction rows', () => history.readRows());
            const exportsDirectory = path.join(testInfo.outputDir, 'transaction-history-exports');

            const filePath = await test.step('Download the transaction CSV', async () => {
                const download = await history.downloadTransactions();
                return DownloadUtil.saveAndVerify(download, exportsDirectory);
            });

            await test.step('Verify CSV headers and match the visible date, amount, balance and description', async () => {
                await verifyTransactionCsv(filePath, displayedRows, timeZone);
            });
        });
    });

    test('@regression filters transaction history by an existing transaction keyword', async ({ transactionHistoryComponent }) => {
        const transactionKeyword = await test.step('Read a keyword from a visible transaction', async () => {
            await transactionHistoryComponent.verifyLoaded();
            return transactionHistoryComponent.getKeywordFromFirstTransaction();
        });

        await test.step('Filter transaction history by the displayed keyword', async () => {
            await transactionHistoryComponent.filterByKeyword(transactionKeyword);
            await transactionHistoryComponent.verifyFilteredTransactionsContain(transactionKeyword);
        });
    });

    test('@regression displays valid calendar dates, USD amounts, balances and descriptions', async ({ transactionHistoryComponent }) => {
        await test.step('Check each visible transaction', async () => {
            await transactionHistoryComponent.verifyDisplayedValues();
        });
    });

    test('@regression clears a no-match filter and restores the original rows in order', async ({ transactionHistoryComponent: history }) => {
        const original = await test.step('Read the populated first page', () => history.readRows());

        await test.step('Filter by an absent keyword and verify the empty result', async () => {
            await history.filterByKeyword(transactionFilters.noMatch);
            await history.verifyEmptyResults();
        });

        await test.step('Clear the filter and compare every row', async () => {
            await history.filterByKeyword('');
            await history.verifyRowsMatch(original);
        });
    });

    test('@regression orders transactions by date in both directions', async ({ transactionHistoryComponent: history }) => {
        await test.step('Sort oldest first', () => history.sortAndVerifyDates('ascending'));
        await test.step('Sort newest first', () => history.sortAndVerifyDates('descending'));
    });

    test('@regression preserves rows across page size changes and next/previous navigation', async ({ transactionHistoryComponent: history }) => {
        const original = await test.step('Reduce the page size from ten to five', () => history.useFiveRowPages());
        await test.step('Verify the remaining rows on page two', () => history.changePage('Next', original));
        await test.step('Return to the first five rows', () => history.changePage('Previous', original));
    });
});
