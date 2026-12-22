import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { routes } from "../../utils/TestData";

export type SelectedTransferAccount = {
    accountName: string;
    accountId: string;
    balance: string;
};

export type SelectedTransferAccounts = {
    from: SelectedTransferAccount;
    to: SelectedTransferAccount;
};

export class TransferFundsPage extends BasePage {
    private readonly pageTitle: Locator;
    private readonly fromAccountSelect: Locator;
    private readonly toAccountSelect: Locator;
    private readonly amountInput: Locator;
    private readonly reviewButton: Locator;
    private readonly reviewDialog: Locator;
    private readonly confirmTransferButton: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByRole("heading", { name: "Transfer Money" });
        this.fromAccountSelect = page.getByRole("combobox", { name: "From" });
        this.toAccountSelect = page.getByRole("combobox", { name: "To" });
        this.amountInput = page.getByPlaceholder("How much would you like to transfer?");
        this.reviewButton = page.getByRole("button", { name: "Review" });
        this.reviewDialog = page.locator('#exampleModal');
        this.confirmTransferButton = this.reviewDialog.locator('button.btn-orange');
    }

    async verifyPageLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(new RegExp(`${routes.transferMoney}$`));
        await expect(this.pageTitle).toBeVisible();
    }

    async verifyTransferFormDisplayed(): Promise<void> {
        await expect(this.fromAccountSelect).toBeVisible();
        await expect(this.toAccountSelect).toBeVisible();
        await expect(this.amountInput).toBeVisible();
        await expect(this.reviewButton).toBeVisible();
        await expect(this.reviewButton).toBeEnabled();
    }

    async verifyAccountChoicesAvailable(): Promise<void> {
        await expect(this.fromAccountSelect.locator('option').first()).toBeAttached();
        await expect(this.toAccountSelect.locator('option').first()).toBeAttached();
    }

    async selectFirstSourceAndSecondDestinationAccounts(): Promise<SelectedTransferAccounts> {
        await this.selectAccount(this.fromAccountSelect, 'From', 0);
        await this.selectAccount(this.toAccountSelect, 'To', 1);

        const from = await this.getSelectedAccount(this.fromAccountSelect);
        const to = await this.getSelectedAccount(this.toAccountSelect);

        expect(from.accountId, 'The source and destination accounts must be different.').not.toBe(to.accountId);
        return { from, to };
    }

    private async getSelectedAccount(accountSelect: Locator): Promise<SelectedTransferAccount> {
        const selectedAccount = (await accountSelect.locator('option:checked').innerText()).trim();
        const match = /^(.*):\s*([^\s]+)\s+-\s+(\$\d+(?:\.\d{1,2})?)$/.exec(selectedAccount);
        const [, accountName, accountId, balance] = match ?? [];

        if (!accountName || !accountId || !balance) {
            throw new Error('Expected the account name, identifier and USD balance in the selected option.');
        }

        return { accountName, accountId, balance };
    }

    async enterAmount(amount: string): Promise<void> {
        await this.amountInput.fill(amount);
    }

    async verifyAmount(amount: string): Promise<void> {
        await expect(this.amountInput).toHaveValue(amount);
    }

    async verifyInvalidAmountCannotBeConfirmed(): Promise<void> {
        if (await this.reviewButton.isDisabled()) {
            await expect(this.reviewDialog).toBeHidden();
            return;
        }

        await this.reviewButton.click();
        await expect.poll(async () => {
            if (await this.reviewDialog.isVisible()) {
                if (await this.confirmTransferButton.isVisible()) {
                    return await this.confirmTransferButton.isDisabled() ? 'blocked' : 'confirmation enabled';
                }
                return 'no confirmation or validation shown in the review dialog';
            }

            const amountRejected = await this.amountInput.evaluate((input: HTMLInputElement) =>
                !input.validity.valid || input.getAttribute('aria-invalid') === 'true'
            );
            return amountRejected ? 'blocked' : 'no amount validation shown';
        }, { message: 'An invalid transfer amount must be rejected before it can be confirmed' }).toBe('blocked');
    }

    async reviewTransfer(formattedAmount: string): Promise<void> {
        await this.reviewButton.click();
        await expect(this.reviewDialog).toBeVisible();
        await expect(this.reviewDialog.locator('p').filter({ hasText: 'Total amount to transfer:' }))
            .toContainText(formattedAmount);
    }

    async verifyReviewAccounts({ from, to }: SelectedTransferAccounts): Promise<void> {
        const lines = this.reviewDialog.locator('p');
        for (const [label, account] of [['From', from], ['To', to]] as const) {
            const line = lines.filter({ hasText: new RegExp('^\\s*' + label + '\\s') });
            await expect(line).toBeVisible();
            await expect.poll(async () => {
                const text = (await line.innerText()).replace(/\s+/g, ' ').trim();
                return text === `${label} ${account.accountName} - ${account.accountId} Current Balance: ${account.balance}`;
            }, { message: label + ' account and balance should match the selection' }).toBe(true);
        }
    }

    async cancelReview(): Promise<void> {
        await this.reviewDialog.getByText('Cancel', { exact: true }).click();
        await expect(this.reviewDialog).toBeHidden();
        await this.verifyPageLoaded();
        await expect(this.amountInput).toBeEditable();
    }

    async verifyAccountsUnchanged(before: SelectedTransferAccounts): Promise<void> {
        await this.page.reload();
        await this.verifyPageLoaded();
        const after = await this.selectFirstSourceAndSecondDestinationAccounts();
        for (const side of ['from', 'to'] as const) {
            expect(after[side].accountId === before[side].accountId, side + ' account should match').toBe(true);
            expect(after[side].balance === before[side].balance, side + ' balance should not change').toBe(true);
        }
    }

    async verifyRequiredAccountSelections(): Promise<void> {
        await this.verifyAccountChoicesAvailable();
        for (const select of [this.fromAccountSelect, this.toAccountSelect]) {
            await expect(select).toHaveJSProperty('required', true);
            await expect(select).toHaveValue('');
            await expect.poll(() => select.evaluate((element: HTMLSelectElement) =>
                element.validity.valueMissing
            ), { message: 'A required account is missing until selected' }).toBe(true);
        }
    }

    async confirmTransfer(): Promise<void> {
        await this.confirmTransferButton.click();
        await expect(this.reviewDialog).toBeHidden();
    }

    private async selectAccount(accountSelect: Locator, fieldName: string, optionIndex: number): Promise<void> {
        const options = accountSelect.locator('option');

        await expect(
            options.nth(optionIndex),
            `${fieldName} should provide at least ${optionIndex + 1} account options`
        ).toBeAttached();
        await accountSelect.selectOption({ index: optionIndex });
        await expect(accountSelect, `${fieldName} should have a selected account`).not.toHaveValue('');
    }
}
