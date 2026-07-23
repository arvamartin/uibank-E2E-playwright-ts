import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';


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


    async login(user: string, pass: string): Promise<void> {
        await this.usernameInput.fill(user);
        await this.passwordInput.fill(pass);
        await this.loginButton.click();
        if (await this.privacyButton.isVisible()) {
            await this.privacyButton.click();
        }
    }
}