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

        expect(response.ok(), `UiBank API login failed (HTTP ${response.status()})`).toBeTruthy();

        return await response.json();
    }

}
