import { test } from '../fixtures';
import { AuthHelper } from '../../utils/api/AuthHelper';
import { users } from '../../utils/TestData';

test.describe('@authentication @regression Logout', () => {
    test('@serial Successful logout persists after reload', async ({ page, request, homePage, accountsPage }) => {
        await test.step('Establish a session and verify access to the account overview', async () => {
            await AuthHelper.loginByApi(page, request, users.validUser.userName, users.validUser.password);
            await accountsPage.verifyAccountOverviewLoaded();
            await homePage.verifySessionTokenExists();
        });

        await test.step('Log out and verify the guest welcome page', async () => {
            await homePage.clickOnLogoutBtn();
            await homePage.verifyGuestWelcome();
        });

        await test.step('Reload and verify the session stays cleared', async () => {
            await page.reload();
            await homePage.verifyGuestWelcome();
        });
    });
});
