import { Page, expect } from '@playwright/test';
import { baseUrl } from '../utils/config';


export class BasePage {

    protected readonly page: Page;


    constructor(page: Page) {
        this.page = page;
    }

    async verifyUrl(route: string): Promise<void> {
        await expect(this.page).toHaveURL(new URL(route, baseUrl).toString());
    }
    

    async errorMsgIsPresent(errorMessage: string): Promise<void> {
        await expect(this.page.getByText(errorMessage, { exact: true })).toBeVisible();
    }

    
    async verifySessionTokenExists(): Promise<void> {
        await expect.poll(() => this.page.evaluate(() =>
            Boolean(localStorage.getItem('sessionToken'))
        )).toBe(true);
    }


    async verifySessionTokenIsNotExist(): Promise<void> {
        await expect.poll(() => this.page.evaluate(() =>
            localStorage.getItem('sessionToken') === null
        )).toBe(true);
    }
}
