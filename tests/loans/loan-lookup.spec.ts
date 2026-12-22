import { test } from '../fixtures';
import { loanLookupData, routes } from '../../utils/TestData';

test.describe('@loans @regression Loan Lookup', () => {
    test('@smoke opens the public lookup form from the Products menu', async ({
        page, headerComponent, loanLookupPage,
    }) => {
        await test.step('Open Loans from the Products menu on the welcome page', async () => {
            await page.goto(routes.welcome);
            await headerComponent.openLoans();
        });

        await test.step('Open Loan Lookup and verify the search form is ready', async () => {
            await loanLookupPage.openFromLoans();
            await loanLookupPage.verifyReady();
        });
    });

    test('shows a no-match result and allows another search', async ({ page, loanLookupPage }) => {
        await test.step('Search for a nonexistent loan and verify the no-match guidance', async () => {
            await page.goto(routes.loanLookup);
            await loanLookupPage.verifyReady();
            await loanLookupPage.search(loanLookupData.missingLoanId);
            await loanLookupPage.verifyNoMatch(loanLookupData.missingLoanId);
        });

        await test.step('Return to the blank form with browser Back', async () => {
            await loanLookupPage.returnToLookup();
        });

        await test.step('Search again with a different nonexistent loan ID', async () => {
            await loanLookupPage.search(loanLookupData.retryLoanId);
            await loanLookupPage.verifyNoMatch(loanLookupData.retryLoanId);
        });
    });
});
