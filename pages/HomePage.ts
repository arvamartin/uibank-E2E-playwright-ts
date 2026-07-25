import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";


export class HomePage extends BasePage {

    private readonly logoutBtn: Locator

    constructor(page: Page) {
        super(page)
        this.logoutBtn = page.getByRole('link', { name: 'Logout' })
    }


    async clickOnLogoutBtn(): Promise<void> {
        await this.logoutBtn.click();
    }
}