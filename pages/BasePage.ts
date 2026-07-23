import { Page, Locator, expect } from '@playwright/test';
import { baseUrl } from '../utils/config';


export class BasePage {

    protected readonly page: Page;


    constructor(page: Page) {
        this.page = page;
    }


    private headerElements = {
        Logout: () => this.page.getByRole('link', { name: 'Logout' }),
        Profile: () => this.page.getByRole('link', { name: 'Profile' }),
        Products: () => this.page.getByRole('button', { name: 'Products' }),
        Accounts: () => this.page.getByRole('link', { name: 'Account' }),
        Help: () => this.page.getByRole('link', { name: 'Help' }),
    };


    async verifyUrl(route: string): Promise<void> {
        await expect(this.page).toHaveURL(new URL(route, baseUrl).toString());
    }


    async verifyHeaderElementsAreDisplayed(...elements: (keyof typeof this.headerElements)[]): Promise<void> {
        for (const element of elements) {
            await expect(this.headerElements[element]()).toBeVisible();
        }
    }
    

    async errorMsgIsPresent(errorMessage: string): Promise<void> {
        await expect(this.page.getByText(errorMessage, { exact: true })).toBeVisible();
    }
}