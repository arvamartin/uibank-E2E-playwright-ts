import { test } from "../fixtures";
import { AuthHelper } from "../../utils/api/AuthHelper";
import { routes, users } from "../../utils/TestData";

test.describe("Transfer Funds", () => {
    test.beforeEach(async ({ page, request }) => {
        await AuthHelper.loginByApi(
            page,
            request,
            users.validUser.userName,
            users.validUser.password
        );
        await page.goto(routes.transferMoney);
    });

    test("shows the source, destination, amount, and review controls", async ({ transferFundsPage }) => {
        await test.step("Verify the Transfer Money page is loaded", async () => {
            await transferFundsPage.verifyPageLoaded();
        });

        await test.step("Verify transfer fields and available account choices", async () => {
            await transferFundsPage.verifyTransferFormDisplayed();
            await transferFundsPage.verifyAccountChoicesAvailable();
        });
    });

    test("accepts an amount in the transfer form", async ({ transferFundsPage }) => {
        await test.step("Verify the transfer form is ready", async () => {
            await transferFundsPage.verifyPageLoaded();
            await transferFundsPage.verifyTransferFormDisplayed();
        });

        await test.step("Enter an amount without submitting a transfer", async () => {
            await transferFundsPage.enterAmount("25");
            await transferFundsPage.verifyAmount("25");
        });
    });
});
