import { Page, expect } from '@playwright/test';

export class HeaderComponent {
    private readonly page: Page;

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

    async verifyHeaderElementsAreDisplayed(...elements: (keyof typeof this.headerElements)[]): Promise<void> {
        for (const element of elements) {
            await expect(this.headerElements[element]()).toBeVisible();
        }
    }

    async openLoans(): Promise<void> {
        const products = this.headerElements.Products();
        const loans = this.page.getByRole('navigation').getByRole('link', { name: 'Loans', exact: true });

        await expect(products).toBeVisible();
        await expect(products).toBeEnabled();
        await products.press('Enter');
        await expect(products).toHaveAttribute('aria-expanded', 'true');
        await expect(loans).toBeVisible();
        await loans.press('Enter');
    }
}
