import { expect } from '@playwright/test';
import { routes } from '../../utils/TestData';
import { BasePage } from '../BasePage';

export class AccountMaintenancePage extends BasePage {
    async verifyScheduledMaintenance(): Promise<void> {
        await this.verifyUrl(routes.accountMaintenance);
        await expect(this.page.getByRole('heading', { name: 'Under Maintenance!', exact: true })).toBeVisible();
        await expect(this.page.getByRole('heading', { name: /currently undergoing scheduled maintenance/i })).toBeVisible();
    }

    async goBack(): Promise<void> {
        await this.page.locator('a').filter({ hasText: /^\s*<\s*$/ }).click();
    }
}
