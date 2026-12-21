import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { routes } from '../utils/TestData';

export class HomePage extends BasePage {

    private readonly logoutBtn: Locator

    constructor(page: Page) {
        super(page)
        this.logoutBtn = page.getByRole('link', { name: 'Logout' })
    }


    async verifyGuestWelcome(): Promise<void> {
        await this.verifyUrl(routes.welcome);
        await expect(this.page.getByRole('heading', { name: /Get started with a UiBank/ })).toBeVisible();
        await expect(this.page.getByRole('link', { name: 'Login', exact: true })).toBeVisible();
        await expect(this.logoutBtn).toBeHidden();
        await this.verifySessionTokenIsNotExist();
    }

    async openLogin(): Promise<void> {
        await this.page.getByRole('link', { name: 'Login', exact: true }).click();
    }

    async clickOnLogoutBtn(): Promise<void> {
        await this.logoutBtn.click();
    }
}
