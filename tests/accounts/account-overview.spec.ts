import { test } from "@playwright/test";
import { HomePage } from "../../pages/HomePage";
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";
import { AccountsPage } from "../../pages/AccountsPage";



test.describe('Account Overview Smoke', () => {
    let accountsPage: AccountsPage;


    test.beforeEach(async ({ page }) => {
        accountsPage = new AccountsPage(page)
    });


    test('Verify account overview page loads', async ({ page, request }, testInfo) => {
        const homePage = new HomePage(page);

        await test.step('Login by API', async () => {
            await AuthHelper.loginByApi
                (
                    page,
                    request,
                    users.validUser.userName,
                    users.validUser.password
                );

            await testInfo.attach('Login credentials', {
                body: JSON.stringify(
                    {
                        username: users.validUser.userName,
                        password: '********',
                    },
                    null,
                    2
                ),
                contentType: 'application/json',
            });
        })

        await test.step('Navigate and verify Accounts page', async () => {
            await page.goto(routes.account)
            await accountsPage.verifyAccountOverviewLoaded();
        });
    });
})