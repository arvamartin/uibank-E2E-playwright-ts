import { test } from '../fixtures';
import { errorHandling, routes, users } from "../../utils/TestData";


test.describe('Authentication Smoke', () => {

    test('Successful login with valid credentials', async ({ loginPage, homePage, page, headerComponent }, testInfo) => {

        await test.step('Open login page', async () => {
            await page.goto(routes.login);
        });

        await test.step('Enter valid credentials and click on login btn', async () => {
            const { userName, password } = users.validUser;
            await loginPage.login(userName, password);

            await testInfo.attach('Login credentials', {
                body: JSON.stringify(
                    {
                        username: userName,
                        password: '********',
                    },
                    null,
                    2
                ),
                contentType: 'application/json',
            });
        });

        await test.step('Verify successful login and redirect to home page', async () => {
            await loginPage.verifyUrl(routes.home);
            await headerComponent.verifyHeaderElementsAreDisplayed('Accounts', 'Products', 'Help', 'Profile', 'Logout');
            await homePage.verifySessionTokenExists();
        });

    });


    test('Unsuccessful login with invalid credentials', async ({ loginPage, page }) => {

        await test.step('Open login page', async () => {
            await page.goto(routes.login);
        });

        await test.step('Enter invalid credentials and click on login btn', async () => {
            const { userName, password } = users.invalidUser;
            await loginPage.login(userName, password);
        })

        await test.step('Verify unsuccessful login', async () => {
            await loginPage.verifyUrl(routes.login);
            await loginPage.errorMsgIsPresent(errorHandling.errormsg.invalid);
            await loginPage.verifySessionTokenIsNotExist()
        })
    });

});