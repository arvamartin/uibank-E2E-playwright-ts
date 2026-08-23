import { test } from '../fixtures';
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";

test.describe('Account Details Functional', () => {

    test.beforeEach(async ({ page, request }, testInfo) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.account);

        await testInfo.attach('Account Details Setup', {
            body: `Logged in and navigated to ${routes.account}`,
            contentType: 'text/plain',
        });
    });

    test('Verify account details are displayed correctly', async ({ accountsPage, accountDetailsPage }) => {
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

    test('Verify transactions section is available on account details', async ({ accountsPage, accountDetailsPage }) => {
        await test.step('Open account details', async () => {
            await accountsPage.openCheckingAccount();
        });

        await test.step('Verify transactions section is displayed', async () => {
            await accountDetailsPage.verifyPageLoaded();
            await accountDetailsPage.verifyTransactionsSectionDisplayed();
            await accountDetailsPage.verifyTransactionTableDisplayed();
            await accountDetailsPage.verifyFilterByKeywordDisplayed();
            await accountDetailsPage.verifyTransactionActionsDisplayed();
        });
    });

    test('Verify navigation to Transfer Money from account details', async ({ accountsPage, accountDetailsPage }) => {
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
