import { expect, Locator, Page } from '@playwright/test';
import { loanLookupData, routes } from '../../utils/TestData';
import { BasePage } from '../BasePage';

export class LoanLookupPage extends BasePage {
    private readonly heading: Locator;
    private readonly loanIdInput: Locator;
    private readonly retrieveButton: Locator;

    constructor(page: Page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Loan Lookup', exact: true });
        this.loanIdInput = page.getByPlaceholder('Enter loan ID here', { exact: true });
        this.retrieveButton = page.getByRole('button', { name: 'Retrieve Loan Details', exact: true });
    }

    async openFromLoans(): Promise<void> {
        await this.verifyUrl(routes.loans);
        const openLookup = this.page.getByRole('button', { name: 'Already Have A Loan?', exact: true });
        await expect(openLookup).toBeVisible();
        await expect(openLookup).toBeEnabled();
        await openLookup.press('Enter');
    }

    async verifyReady(): Promise<void> {
        await this.verifyUrl(routes.loanLookup);
        await expect(this.heading).toBeVisible();
        await expect(this.loanIdInput).toBeEditable();
        await expect(this.retrieveButton).toBeVisible();
        await expect(this.retrieveButton).toBeEnabled();
    }

    async search(loanId: string): Promise<void> {
        await this.loanIdInput.fill(loanId);
        await expect(this.retrieveButton).toBeVisible();
        await expect(this.retrieveButton).toBeEnabled();
        await this.retrieveButton.press('Enter');
    }

    async verifyNoMatch(loanId: string): Promise<void> {
        await this.verifyUrl(`${routes.loanDetails}/false/${encodeURIComponent(loanId)}`);
        await expect(this.page.getByRole('heading', { name: loanLookupData.noMatchMessage, exact: true })).toBeVisible();
        await expect(this.page.getByRole('heading', { name: loanLookupData.retryMessage, exact: true })).toBeVisible();
    }

    async returnToLookup(): Promise<void> {
        await this.page.goBack({ waitUntil: 'domcontentloaded' });
        await this.verifyReady();
        await expect(this.loanIdInput).toHaveValue('');
    }
}
