import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { AccountsPage } from '../pages/account/AccountsPage';
import { AccountDetailsPage } from '../pages/account/AccountDetailsPage';
import { HeaderComponent } from '../pages/components/HeaderComponent';

type MyFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  accountsPage: AccountsPage;
  accountDetailsPage: AccountDetailsPage;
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
  headerComponent: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
});
