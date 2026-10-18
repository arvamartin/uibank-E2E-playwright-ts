import { test } from "../fixtures";
import { AuthHelper } from "../../utils/api/AuthHelper";
import { addUsdAmount, subtractUsdAmount } from "../../utils/MoneyUtil";
import { routes, transfers, users } from "../../utils/TestData";

test.describe("@transfers Transfer Funds", () => {
    test.beforeEach(async ({ page, request }) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.transferMoney);
    });

    test("@smoke shows the source, destination, amount, and review controls", async ({ transferFundsPage }) => {
        await test.step("Verify the Transfer Money page is loaded", async () => {
            await transferFundsPage.verifyPageLoaded();
        });

        await test.step("Verify transfer fields and available account choices", async () => {
            await transferFundsPage.verifyTransferFormDisplayed();
            await transferFundsPage.verifyAccountChoicesAvailable();
        });
    });

    test("@regression @mutation transfers funds between the first and second accounts and verifies both account histories", async ({
        page,
        browserName,
        accountsPage,
        accountDetailsPage,
        transactionHistoryComponent,
        transferFundsPage,
    }) => {
        test.skip(
            browserName !== 'chromium',
            'This state-changing workflow uses the single shared source/destination account pair and must not run concurrently across browsers.'
        );

        const selectedAccounts = await test.step("Select the first account as source and the second account as destination", async () => {
            await page.goto(routes.transferMoney);
            await transferFundsPage.verifyPageLoaded();
            await transferFundsPage.verifyTransferFormDisplayed();
            return transferFundsPage.selectFirstSourceAndSecondDestinationAccounts();
        });

        const expectedTransactionDate = new Intl.DateTimeFormat('en-US', {
            day: '2-digit',
            month: '2-digit',
            timeZone: 'Europe/Budapest',
            year: '2-digit',
        }).format(new Date());
        const expectedSourceBalance = subtractUsdAmount(
            selectedAccounts.from.balance,
            transfers.controlledAmount
        );
        const expectedDestinationBalance = addUsdAmount(
            selectedAccounts.to.balance,
            transfers.controlledAmount
        );

        await test.step("Review and confirm the controlled transfer", async () => {
            await transferFundsPage.enterAmount(transfers.controlledAmount);
            await transferFundsPage.verifyAmount(transfers.controlledAmount);
            await transferFundsPage.reviewTransfer(transfers.formattedControlledAmount);
            await transferFundsPage.confirmTransfer();
        });

        await test.step("Verify the transfer-out entry and decreased balance for the source account", async () => {
            await page.goto(routes.account);
            await accountsPage.openAccountByName(selectedAccounts.from.accountName);
            await accountDetailsPage.verifyPageLoaded();
            await accountDetailsPage.verifyAccountBalance(expectedSourceBalance);
            await transactionHistoryComponent.verifyTransferToTransaction(
                expectedTransactionDate,
                transfers.formattedControlledAmount,
                expectedSourceBalance,
                selectedAccounts.to.accountId
            );
        });

        await test.step("Verify the transfer-in entry and increased balance for the destination account", async () => {
            await page.goto(routes.account);
            await accountsPage.openAccountByName(selectedAccounts.to.accountName);
            await accountDetailsPage.verifyPageLoaded();
            await accountDetailsPage.verifyAccountBalance(expectedDestinationBalance);
            await transactionHistoryComponent.verifyTransferFromTransaction(
                expectedTransactionDate,
                transfers.formattedControlledAmount,
                expectedDestinationBalance,
                selectedAccounts.from.accountId
            );
        });
    });
});
