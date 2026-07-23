import test from "@playwright/test";
import { errorHandling, routes, users } from "../utils/TestData";
import { LoginPage } from "../pages/LoginPage";

test.describe('Authentication Smoke', () => {

    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
    });


    test('Successful login with valid credentials', async ({ page }) => {

        await test.step('Open login page', async () => {
            await page.goto(routes.login);
        });

        await test.step('Enter valid credentials and click on login btn', async () => {
            const { userName, password } = users.validUser;
            await loginPage.login(userName, password);
        });

        await test.step('Verify successful login and redirect to home page', async () => {
            await loginPage.verifyUrl(routes.home);
            await loginPage.verifyHeaderElementsAreDisplayed('Accounts','Products', 'Help', 'Profile', 'Logout');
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
      })
   });

});