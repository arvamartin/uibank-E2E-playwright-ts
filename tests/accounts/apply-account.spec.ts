import { test } from '../fixtures';
import { AuthHelper } from '../../utils/api/AuthHelper';
import { accountApplication, routes, users } from '../../utils/TestData';

test.describe('@accounts Apply for New Account', () => {
    test.beforeEach(async ({ page, request }) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.account);
    });

    test('@smoke @regression opens the account application from the account overview', async ({
        accountsPage,
        applyAccountPage,
    }) => {
        await test.step('Open the new-account application', async () => {
            await accountsPage.verifyPageLoaded();
            await accountsPage.clickApplyForNewAccount();
        });

        await test.step('Verify the account-application page is loaded', async () => {
            await applyAccountPage.verifyPageLoaded();
        });
    });

    test('@regression displays the account application fields and supported account types', async ({
        page,
        applyAccountPage,
    }) => {
        await page.goto(routes.applyNewAccount);

        await test.step('Verify the application form controls', async () => {
            await applyAccountPage.verifyPageLoaded();
            await applyAccountPage.verifyFormDisplayed();
        });

        await test.step('Verify supported account-type choices', async () => {
            await applyAccountPage.verifyAccountTypeChoices();
        });
    });

    test('@regression returns to the account overview from the account application', async ({
        page,
        accountsPage,
        applyAccountPage,
    }) => {
        await page.goto(routes.applyNewAccount);

        await test.step('Use the application back control', async () => {
            await applyAccountPage.navigateBack();
        });

        await test.step('Verify the account overview is displayed', async () => {
            await accountsPage.verifyPageLoaded();
        });
    });

    test('@regression discards an unfinished savings application on back navigation', async ({
        page, applyAccountPage, accountsPage,
    }) => {
        await test.step('Start a savings application without submitting it', async () => {
            await page.goto(routes.applyNewAccount);
            await applyAccountPage.verifyBlankApplication();
            await applyAccountPage.enterNickname(accountApplication.nicknamePrefix);
            await applyAccountPage.selectAccountType('Savings');
        });

        await test.step('Go back and reopen a blank application', async () => {
            await applyAccountPage.navigateBack();
            await accountsPage.verifyAccountOverviewLoaded();
            await accountsPage.clickApplyForNewAccount();
            await applyAccountPage.verifyBlankApplication();
        });
    });

    test('@regression @serial prevents an empty application from submitting an account creation request', async ({ page, applyAccountPage, blockWrites }) => {
        await page.goto(routes.applyNewAccount);
        await applyAccountPage.verifyBlankApplication();
        await blockWrites();

        await test.step('Submit the empty application', async () => {
            await applyAccountPage.apply();
        });

        await test.step('Verify the incomplete application stays on the form', async () => {
            await applyAccountPage.verifyIncompleteApplicationIsRejected();
        });
    });

    test('@regression @mutation creates a checking account and displays it in the overview', async ({
        page,
        accountsPage,
        applyAccountPage,
    }, testInfo) => {
        const nickname = `${accountApplication.nicknamePrefix}-${testInfo.project.name}-${Date.now()}`;

        await page.goto(routes.applyNewAccount);

        await test.step('Complete the controlled account application', async () => {
            await applyAccountPage.verifyPageLoaded();
            await applyAccountPage.enterNickname(nickname);
            await applyAccountPage.selectAccountType(accountApplication.accountType);
            await applyAccountPage.apply();
        });

        await test.step('Verify the created account result', async () => {
            await applyAccountPage.verifyAccountCreated(nickname);
        });

        await test.step('Verify the new account is visible in the account overview', async () => {
            await applyAccountPage.viewAccounts();
            await accountsPage.verifyPageLoaded();
            await accountsPage.verifyAccountWithNicknameDisplayed(nickname);
        });
    });
});
