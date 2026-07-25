import { APIRequestContext, Page } from "@playwright/test";
import { AuthApi } from "./AuthApi";
import { routes } from "../TestData";


export class AuthHelper {

    static async loginByApi(
        page: Page,
        request: APIRequestContext,
        username: string,
        password: string
    ): Promise<void> {

        const login = await AuthApi.login(
            request,
            username,
            password
        );

      
        await page.goto(routes.login);

        await page.evaluate(({ token, userId }) => {

                localStorage.setItem("sessionToken", token);
                localStorage.setItem("userId", userId);

            },
            {
                token: login.id,
                userId: login.userId,
            }
        );

        await page.goto(routes.home);
    }
}