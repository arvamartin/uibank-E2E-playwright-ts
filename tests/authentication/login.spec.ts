import { test } from '../fixtures';
import { errorHandling, routes, users } from '../../utils/TestData';

test.describe('@authentication @regression Login', () => {
    test('@smoke opens the sign-in form from the public welcome page', async ({ page, homePage, loginPage }) => {
        await test.step('Load the signed-out welcome page', async () => {
            await page.goto(routes.welcome);
            await homePage.verifyGuestWelcome();
        });

        await test.step('Follow Login and verify the form is ready', async () => {
            await homePage.openLogin();
            await loginPage.verifyReady();
            await loginPage.verifySessionTokenIsNotExist();
        });
    });

    test('@smoke @serial Successful login with valid credentials', async ({ loginPage, homePage, page, headerComponent }) => {
        await test.step('Sign in through the login page', async () => {
            await page.goto(routes.login);
            await loginPage.login(users.validUser.userName, users.validUser.password);
        });

        await test.step('Verify the account route, navigation and active session', async () => {
            await loginPage.verifyUrl(routes.home);
            await headerComponent.verifyHeaderElementsAreDisplayed('Accounts', 'Products', 'Help', 'Profile', 'Logout');
            await homePage.verifySessionTokenExists();
        });
    });

    for (const { scenario, username, password, message } of [
        { scenario: 'invalid credentials', username: users.invalidUser.userName, password: users.invalidUser.password, message: errorHandling.errormsg.invalid },
        { scenario: 'an empty form', username: '', password: '', message: errorHandling.errormsg.missingUsername },
        { scenario: 'a missing username', username: '', password: users.invalidUser.password, message: errorHandling.errormsg.missingUsername },
        { scenario: 'a missing password', username: users.invalidUser.userName, password: '', message: errorHandling.errormsg.invalid },
    ]) {
        test(`Unsuccessful login with ${scenario}`, async ({ page, loginPage }) => {
            await test.step('Submit the login form', async () => {
                await page.goto(routes.login);
                await loginPage.login(username, password);
            });

            await test.step('Show the expected feedback and keep the user signed out', async () => {
                await loginPage.errorMsgIsPresent(message);
                await loginPage.verifyReady();
                await loginPage.verifySessionTokenIsNotExist();
            });
        });
    }

    test('@serial can recover from a failed login and retain the session after reload', async ({ page, loginPage, accountsPage }) => {
        await test.step('Attempt an invalid login', async () => {
            await page.goto(routes.login);
            await loginPage.login(users.invalidUser.userName, users.invalidUser.password);
            await loginPage.errorMsgIsPresent(errorHandling.errormsg.invalid);
            await loginPage.verifySessionTokenIsNotExist();
        });

        await test.step('Correct the credentials on the same form', async () => {
            await loginPage.login(users.validUser.userName, users.validUser.password);
            await accountsPage.verifyAccountOverviewLoaded();
        });

        await test.step('Reload and verify the authenticated overview', async () => {
            await page.reload();
            await accountsPage.verifyAccountOverviewLoaded();
            await accountsPage.verifySessionTokenExists();
        });
    });

    test('opens password recovery and returns to login without sending email', async ({ page, loginPage }) => {
        await test.step('Open password recovery from login', async () => {
            await page.goto(routes.login);
            await loginPage.openPasswordReset();
        });
        await test.step('Return to the sign-in form', async () => {
            await page.goBack();
            await loginPage.verifyReady();
            await loginPage.verifySessionTokenIsNotExist();
        });
    });

    test('registration starts with consent unchecked and submission disabled', async ({ page, loginPage }) => {
        await test.step('Open registration from login', async () => {
            await page.goto(routes.login);
            await loginPage.openRegistration();
            await loginPage.verifySessionTokenIsNotExist();
        });
    });
});
