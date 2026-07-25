import test from "@playwright/test";
import { errorHandling, routes, users } from "../../utils/TestData";
import { LoginPage } from "../../pages/LoginPage";
import { HomePage } from "../../pages/HomePage";


test.describe('Authentication Smoke', () => {

    let loginPage: LoginPage;
    let homepage: HomePage;

    
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        homepage = new HomePage(page)
    });


    test('Successful login with valid credentials', async ({ page }, testInfo) => {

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
            await homepage.verifyHeaderElementsAreDisplayed('Accounts', 'Products', 'Help', 'Profile', 'Logout');
            await homepage.verifySessionTokenExists();
        });

    });


    test('Unsuccessful login with invalid credentials', async ({ page }) => {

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