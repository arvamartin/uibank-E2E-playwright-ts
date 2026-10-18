import path from 'node:path';
import { test } from '../fixtures';
import { AuthHelper } from '../../utils/api/AuthHelper';
import { DownloadUtil } from '../../utils/DownloadUtil';
import { routes, users } from '../../utils/TestData';

test.describe('@accounts Transaction History', () => {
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

    test('@regression displays the transaction history columns and controls', async ({ page, transactionHistoryComponent, accountDetailsPage }) => {
        const accountDetailsUrl = page.url();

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

        await test.step('Return to transaction history', async () => {
            await page.goto(accountDetailsUrl);
            await accountDetailsPage.verifyPageLoaded();
        });

        await test.step('Open Dispute Transaction from transaction history', async () => {
            await transactionHistoryComponent.clickDisputeTransaction();
        });

        await test.step('Verify the account maintenance route', async () => {
            await accountDetailsPage.verifyUrl(routes.accountMaintenance);
        });
    });

    test('@regression downloads the account statement', async ({ transactionHistoryComponent }, testInfo) => {
        const exportsDirectory = path.join(testInfo.outputDir, 'account-statement-export');

        await test.step('Download and verify the account statement', async () => {
            const statementDownload = await transactionHistoryComponent.downloadStatement();
            await DownloadUtil.saveAndVerify(statementDownload, exportsDirectory);
        });
    });

    test('@regression downloads the transaction export', async ({ transactionHistoryComponent }, testInfo) => {
        const exportsDirectory = path.join(testInfo.outputDir, 'transaction-history-exports');

        await test.step('Download and verify the transaction export', async () => {
            const transactionsDownload = await transactionHistoryComponent.downloadTransactions();
            await DownloadUtil.saveAndVerify(transactionsDownload, exportsDirectory);
        });
    });

    test('@regression filters transaction history by an existing transaction keyword', async ({ transactionHistoryComponent }) => {
        const transactionKeyword = await test.step('Read a distinct keyword from a visible transaction', async () => {
            await transactionHistoryComponent.verifyLoaded();
            return transactionHistoryComponent.getDistinctKeywordFromFirstTransaction();
        });

        await test.step('Filter transaction history by the displayed keyword', async () => {
            await transactionHistoryComponent.filterByKeyword(transactionKeyword);
            await transactionHistoryComponent.verifyFilteredTransactionsContain(transactionKeyword);
        });
    });
});

