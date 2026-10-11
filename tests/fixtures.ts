import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { AccountsPage } from '../pages/account/AccountsPage';
import { AccountDetailsPage } from '../pages/account/AccountDetailsPage';
import { TransferFundsPage } from '../pages/account/TransferFundsPage';
import { HeaderComponent } from '../pages/components/HeaderComponent';

type MyFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  accountsPage: AccountsPage;
  accountDetailsPage: AccountDetailsPage;
  transferFundsPage: TransferFundsPage;
  headerComponent: HeaderComponent;
};

export const test = base.extend<MyFixtures>({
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
  transferFundsPage: async ({ page }, use) => {
    await use(new TransferFundsPage(page));
  },
  headerComponent: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
});
