import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { routes } from "../../utils/TestData";

export class TransferFundsPage extends BasePage {
    private readonly pageTitle: Locator;
    private readonly fromAccountSelect: Locator;
    private readonly toAccountSelect: Locator;
    private readonly amountInput: Locator;
    private readonly reviewButton: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByRole("heading", { name: "Transfer Money" });
        this.fromAccountSelect = page.getByRole("combobox", { name: "From" });
        this.toAccountSelect = page.getByRole("combobox", { name: "To" });
        this.amountInput = page.getByPlaceholder("How much would you like to transfer?");
        this.reviewButton = page.getByRole("button", { name: "Review" });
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

    async enterAmount(amount: string): Promise<void> {
        await this.amountInput.fill(amount);
    }

    async verifyAmount(amount: string): Promise<void> {
        await expect(this.amountInput).toHaveValue(amount);
    }
}
