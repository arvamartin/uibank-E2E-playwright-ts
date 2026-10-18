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
        expect(await this.fromAccountSelect.locator("option").count()).toBeGreaterThan(0);
        expect(await this.toAccountSelect.locator("option").count()).toBeGreaterThan(0);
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
            throw new Error(`Unable to read the selected account: ${selectedAccount}`);
        }

        return { accountName, accountId, balance };
    }

    async enterAmount(amount: string): Promise<void> {
        await this.amountInput.fill(amount);
    }

    async verifyAmount(amount: string): Promise<void> {
        await expect(this.amountInput).toHaveValue(amount);
    }

    async reviewTransfer(formattedAmount: string): Promise<void> {
        await this.reviewButton.click();
        await expect(this.reviewDialog).toBeVisible();
        await expect(this.reviewDialog).toContainText(formattedAmount);
    }

    async confirmTransfer(): Promise<void> {
        await this.confirmTransferButton.click();
        await expect(this.reviewDialog).toBeHidden();
    }

    private async selectAccount(accountSelect: Locator, fieldName: string, optionIndex: number): Promise<void> {
        const options = accountSelect.locator('option');

        await accountSelect.click();
        await expect(
            options.nth(optionIndex),
            `${fieldName} should provide at least ${optionIndex + 1} account options`
        ).toBeAttached();
        await accountSelect.selectOption({ index: optionIndex });
        await expect(accountSelect, `${fieldName} should have a selected account`).not.toHaveValue('');
    }
}
