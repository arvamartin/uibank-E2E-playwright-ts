import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { routes } from '../../utils/TestData';

export type AccountType = 'Checking' | 'Savings';

export class ApplyAccountPage extends BasePage {
    private readonly pageTitle: Locator;
    private readonly nicknameInput: Locator;
    private readonly accountTypeSelect: Locator;
    private readonly applyButton: Locator;
    private readonly backControl: Locator;
    private readonly approvalHeading: Locator;
    private readonly accountIdHeading: Locator;
    private readonly accountNameHeading: Locator;
    private readonly viewAccountsControl: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByRole('heading', { name: 'Apply For A New Account' });
        this.nicknameInput = page.getByLabel('Give a Nickname to Your Account');
        this.accountTypeSelect = page.getByRole('combobox', { name: 'Type of Account' });
        this.applyButton = page.getByRole('button', { name: 'Apply' });
        this.backControl = page.locator('a').filter({ hasText: '<' });
        this.approvalHeading = page.getByRole('heading', { name: "You've been approved for a new account!" });
        this.accountIdHeading = page.getByRole('heading', { name: /Your new account id is:/ });
        this.accountNameHeading = page.getByRole('heading', { name: /Account Name:/ });
        this.viewAccountsControl = page.getByText('View Your Accounts', { exact: true });
    }

    async verifyPageLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(new RegExp(`${routes.applyNewAccount}$`));
        await expect(this.pageTitle).toBeVisible();
    }

    async verifyFormDisplayed(): Promise<void> {
        await expect(this.nicknameInput).toBeVisible();
        await expect(this.nicknameInput).toBeEditable();
        await expect(this.accountTypeSelect).toBeVisible();
        await expect(this.accountTypeSelect).toBeEnabled();
        await expect(this.applyButton).toBeVisible();
        await expect(this.applyButton).toBeEnabled();
    }

    async verifyAccountTypeChoices(): Promise<void> {
        await expect(this.accountTypeSelect.locator('option')).toHaveText(['Checking', 'Savings']);
    }

    async enterNickname(nickname: string): Promise<void> {
        await this.nicknameInput.fill(nickname);
        await expect(this.nicknameInput).toHaveValue(nickname);
    }

    async selectAccountType(accountType: AccountType): Promise<void> {
        await this.accountTypeSelect.selectOption({ label: accountType });
        await expect(this.accountTypeSelect).toHaveValue(accountType.toLowerCase());
    }

    async verifyBlankApplication(): Promise<void> {
        await this.verifyPageLoaded();
        await expect(this.nicknameInput).toHaveValue('');
        await expect(this.accountTypeSelect).toHaveValue('');
    }

    async apply(): Promise<void> {
        await this.applyButton.click();
    }

    async navigateBack(): Promise<void> {
        await this.backControl.click();
    }

    async verifyIncompleteApplicationIsRejected(): Promise<void> {
        await expect(this.accountTypeSelect).toHaveJSProperty('required', true);
        await expect(this.accountTypeSelect).toHaveValue('');
        await expect(
            this.page,
            'An incomplete application must remain on the application form and must not create an account.'
        ).toHaveURL(new RegExp(`${routes.applyNewAccount}$`));
        await expect(this.pageTitle).toBeVisible();
    }

    async verifyAccountCreated(nickname: string): Promise<void> {
        await expect(this.page).toHaveURL(/\/accounts\/account-create-results\//);
        await expect(this.approvalHeading).toBeVisible();
        await expect(this.accountNameHeading).toContainText(nickname);

        const accountId = (await this.accountIdHeading.innerText())
            .replace('Your new account id is:', '')
            .trim();

        expect(accountId, 'A successfully created account should receive a non-placeholder account id.').not.toBe('');
        expect(accountId, 'A successfully created account should not receive the placeholder account id.').not.toBe('0');
    }

    async viewAccounts(): Promise<void> {
        await this.viewAccountsControl.click({ noWaitAfter: true });
    }
}
