import { test } from '../fixtures';
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";

test.describe('@regression @accounts Account Details', () => {

    test.beforeEach(async ({ page, request }) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.account);
    });

    test('displays account details that are consistent with the account overview', async ({ accountsPage, accountDetailsPage }) => {
        const account = await test.step('Capture account data from account overview', async () => {
            await accountsPage.verifyAccountOverviewLoaded();

            return {
                name: await accountsPage.cards.getFirstAccountName(),
                balance: await accountsPage.cards.getFirstAccountBalance(),
            };
        });

        await test.step('Open account details', async () => {
            await accountsPage.openCheckingAccount();
        });

        await test.step('Verify account details match account overview', async () => {
            await accountDetailsPage.verifyPageLoaded();
            await accountDetailsPage.verifyAccountName(account.name);
            await accountDetailsPage.verifyAccountBalance(account.balance);
        });
    });

    test('navigates to Transfer Money from the selected account details', async ({ accountsPage, accountDetailsPage }) => {
        await test.step('Open account details', async () => {
            await accountsPage.openCheckingAccount();
        });

        await test.step('Click Transfer Money link', async () => {
            await accountDetailsPage.clickTransferMoney();
        });

        await test.step('Verify URL routes successfully to Transfer Money', async () => {
            await accountDetailsPage.verifyUrl(routes.transferMoney);
        });
    });
});
