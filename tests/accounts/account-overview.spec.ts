// tests/accounts/account-overview.spec.ts
import { test } from '../fixtures';
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";

test.describe('@smoke @regression @accounts Account Overview', () => {

    test('Verify account overview page and accounts are displayed correctly', async ({ page, request, accountsPage }) => {

        await test.step('Login by API and navigate to account overview', async () => {
            await AuthHelper.loginByApi(
                page,
                request,
                users.validUser.userName,
                users.validUser.password
            );
            await page.goto(routes.account);
        });

        await test.step('Verify account overview page and accounts are displayed correctly', async () => {
            await accountsPage.verifyAccountOverviewLoaded();

            await accountsPage.cards.verifyCheckingAccountDisplayed();
            await accountsPage.cards.verifySavingsAccountDisplayed();
            await accountsPage.cards.verifyAccountCardsClickable();
            await accountsPage.cards.verifyAccountBalanceDisplayed();
        });
    });
});
