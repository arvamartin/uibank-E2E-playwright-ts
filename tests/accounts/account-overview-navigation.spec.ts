import { test } from '../fixtures';
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";

test.describe('@regression @accounts Account Overview Navigation', () => {

    test.beforeEach(async ({ page, request }, testInfo) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.account);

        await testInfo.attach('Navigation Setup', {
            body: `Logged in and navigated to ${routes.account}`,
            contentType: 'text/plain',
        });
    });


    test('@smoke Verify navigation to Transfer Funds page', async ({ accountsPage, transferFundsPage }) => {
        await test.step('Click on Transfer Funds button', async () => {
            await accountsPage.clickTransferFunds();
        });

        await test.step('Verify URL routes successfully to Transfer Funds', async () => {
            await transferFundsPage.verifyPageLoaded();
        });
    });


    test('Verify navigation to Apply For New Account page', async ({ accountsPage }) => {
        await test.step('Click on Apply For New Account button', async () => {
            await accountsPage.clickApplyForNewAccount();
        });

        await test.step('Verify URL routes successfully to Apply Account', async () => {
            await accountsPage.verifyUrl(routes.applyNewAccount);
        });
    });


    test('Verify browser back button returns user to Account Overview', async ({ page, accountsPage }) => {
        await test.step('Navigate away to Transfer Funds', async () => {
            await accountsPage.clickTransferFunds();
        });

        await test.step('Trigger browser back and verify Accounts Overview route', async () => {
            await page.goBack();
            await accountsPage.verifyAccountOverviewLoaded();
        });
    });

});
