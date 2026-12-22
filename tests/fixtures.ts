import { expect, test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { AccountsPage } from '../pages/account/AccountsPage';
import { AccountDetailsPage } from '../pages/account/AccountDetailsPage';
import { AccountMaintenancePage } from '../pages/account/AccountMaintenancePage';
import { TransferFundsPage } from '../pages/account/TransferFundsPage';
import { ApplyAccountPage } from '../pages/account/ApplyAccountPage';
import { HeaderComponent } from '../pages/components/HeaderComponent';
import { TransactionHistoryComponent } from '../pages/components/TransactionHistoryComponent';
import { LoanLookupPage } from '../pages/loans/LoanLookupPage';
import { acquireTestSlot, schedulerWaitMs } from '../utils/TestRunScheduler';

type MyFixtures = {
  testSlot: void;
  blockWrites: () => Promise<void>;
  loginPage: LoginPage;
  homePage: HomePage;
  accountsPage: AccountsPage;
  accountDetailsPage: AccountDetailsPage;
  accountMaintenancePage: AccountMaintenancePage;
  transferFundsPage: TransferFundsPage;
  applyAccountPage: ApplyAccountPage;
  headerComponent: HeaderComponent;
  transactionHistoryComponent: TransactionHistoryComponent;
  loanLookupPage: LoanLookupPage;
};

export const test = base.extend<MyFixtures>({
  testSlot: [async ({}, use, testInfo) => {
    const exclusive = testInfo.tags.includes('@serial') || testInfo.tags.includes('@mutation');
    const release = await acquireTestSlot(testInfo.config, exclusive);
    try {
      await use();
    } finally {
      release();
    }
  }, { auto: true, timeout: schedulerWaitMs + 5_000 }],
  blockWrites: async ({ context }, use) => {
    const blockedMethods: string[] = [];
    await use(async () => {
      await context.route('**/*', async route => {
        const method = route.request().method();
        if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
          await route.continue();
        } else {
          blockedMethods.push(method);
          await route.abort();
        }
      });
    });
    expect(blockedMethods, 'Blocked a write request during a read-only flow').toEqual([]);
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  accountsPage: async ({ page }, use) => {
    await use(new AccountsPage(page));
  },
  accountDetailsPage: async ({ page }, use) => {
    await use(new AccountDetailsPage(page));
  },
  accountMaintenancePage: async ({ page }, use) => {
    await use(new AccountMaintenancePage(page));
  },
  transferFundsPage: async ({ page }, use) => {
    await use(new TransferFundsPage(page));
  },
  applyAccountPage: async ({ page }, use) => {
    await use(new ApplyAccountPage(page));
  },
  headerComponent: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  transactionHistoryComponent: async ({ page }, use) => {
    await use(new TransactionHistoryComponent(page));
  },
  loanLookupPage: async ({ page }, use) => {
    await use(new LoanLookupPage(page));
  },
});
