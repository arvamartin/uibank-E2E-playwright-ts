import { APIRequestContext, expect } from "@playwright/test";

export interface LoginResponse {
    id: string;
    ttl: number;
    created: string;
    userId: string;
}

export class AuthApi {

    static async login(
        request: APIRequestContext,
        username: string,
        password: string
    ): Promise<LoginResponse> {

        const response = await request.post(
            "https://uibank-api.azurewebsites.net/api/users/login",
            {
                data: {
                    username,
                    password,
                },
            }
        );

        expect(response.ok()).toBeTruthy();

        return await response.json();
    }

}