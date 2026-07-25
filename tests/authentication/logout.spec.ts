import test from "@playwright/test";
import { HomePage } from "../../pages/HomePage";
import { AuthHelper } from "../../utils/api/AuthHelper";
import { users, routes } from "../../utils/TestData";



test.describe('Authentication Smoke', () => {

    test('Successful logout', async ({ page, request }, testInfo) => {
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

        await test.step('Perform logout', async () => {
            await homePage.clickOnLogoutBtn();
            await homePage.verifyUrl(routes.welcome);
            await homePage.verifySessionTokenIsNotExist();
        });


    });
})  