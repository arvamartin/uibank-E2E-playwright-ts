import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { AccountsPage } from '../pages/account/AccountsPage';
import { HeaderComponent } from '../pages/components/HeaderComponent';

type MyFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  accountsPage: AccountsPage;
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
  headerComponent: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
});
