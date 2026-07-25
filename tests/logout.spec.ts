import test from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { routes, users } from "../utils/TestData";
import { AuthHelper } from "../utils/api/AuthHelper";


test.describe('Authentication Smoke', () => {
    let homePage: HomePage;

    test.beforeEach(async ({ page }) => {
        homePage = new HomePage(page)
    });

    test('Successful logout', async ({ page, request }, testInfo) => {

        await test.step('Login by API', async () => {
            AuthHelper.loginByApi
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

        await test.step('Perform logout', async () => {
            await homePage.clickOnLogoutBtn();
            await homePage.verifyUrl(routes.welcome);
        });


    });
})  