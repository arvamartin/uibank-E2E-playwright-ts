import { expect, Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { routes } from '../utils/TestData';

export class LoginPage extends BasePage {

    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly privacyButton: Locator;


    constructor(page: Page) {
        super(page);
        this.usernameInput = page.locator('#username');
        this.passwordInput = page.locator('#password');
        this.loginButton = page.getByRole('button', { name: 'Sign In' });
        this.privacyButton = page.getByRole('button', { name: 'I agree to the Privacy Policy ' });
    }


    async verifyReady(): Promise<void> {
        await this.verifyUrl(routes.login);
        await expect(this.page.getByRole('heading', { name: 'Login', exact: true })).toBeVisible();
        await expect(this.usernameInput).toBeEditable();
        await expect(this.passwordInput).toBeEditable();
        await expect(this.passwordInput).toHaveAttribute('type', 'password');
        await expect(this.loginButton).toBeEnabled();
    }

    async openPasswordReset(): Promise<void> {
        await this.page.getByRole('link', { name: 'Forgot Your Password?' }).click();
        await this.verifyUrl(routes.passwordRequest);
        await expect(this.page.getByRole('heading', { name: 'Password Reset' })).toBeVisible();
        await expect(this.page.getByRole('textbox', { name: 'Enter Your Email' })).toBeEditable();
        await expect(this.page.getByRole('button', { name: 'Reset Password' })).toBeVisible();
    }

    async openRegistration(): Promise<void> {
        await this.page.getByRole('link', { name: 'Register For Account' }).click();
        await this.verifyUrl(routes.registration);
        await expect(this.page.getByRole('heading', { name: 'Registration' })).toBeVisible();
        await expect(this.page.getByRole('checkbox', { name: /Privacy Policy/ })).not.toBeChecked();
        await expect(this.page.getByRole('button', { name: 'Register', exact: true })).toBeDisabled();
    }

    async login(user: string, pass: string): Promise<void> {
        await this.usernameInput.fill(user);
        await this.passwordInput.fill(pass);
        await this.loginButton.click();
        if (await this.privacyButton.isVisible()) {
            await this.privacyButton.click();
        }
    }
}
