// tests/accounts/account-overview.spec.ts
import { test } from '../fixtures';
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";

test.describe('Account Overview Smoke', () => {

    test('Verify account overview page and accounts are displayed correctly', async ({ page, request, accountsPage }, testInfo) => {

        await test.step('Login by API and navigate to account overview', async () => {
            await AuthHelper.loginByApi(
                page,
                request,
                users.validUser.userName,
                users.validUser.password
            );
            await page.goto(routes.account);

            await testInfo.attach('Account Overview Smoke', {
                body: JSON.stringify(
                    {
                        username: users.validUser.userName,
                        route: routes.account,
                    },
                    null,
                    2
                ),
                contentType: 'application/json',
            });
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