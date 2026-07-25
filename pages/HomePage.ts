import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";


export class HomePage extends BasePage {

    private readonly logoutBtn: Locator

    constructor(page: Page) {
        super(page)
        this.logoutBtn = page.getByRole('link', { name: 'Logout' })
    }

    private headerElements = {
        Logout: () => this.page.getByRole('link', { name: 'Logout' }),
        Profile: () => this.page.getByRole('link', { name: 'Profile' }),
        Products: () => this.page.getByRole('button', { name: 'Products' }),
        Accounts: () => this.page.getByRole('link', { name: 'Account' }),
        Help: () => this.page.getByRole('link', { name: 'Help' }),
    };


    async verifyHeaderElementsAreDisplayed(...elements: (keyof typeof this.headerElements)[]): Promise<void> {
        for (const element of elements) {
            await expect(this.headerElements[element]()).toBeVisible();
        }
    }


    async clickOnLogoutBtn(): Promise<void> {
        await this.logoutBtn.click();
    }
}