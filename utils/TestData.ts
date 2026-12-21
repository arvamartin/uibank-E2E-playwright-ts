import { requiredEnv } from './config';


export const users = {
    validUser: {
        email: requiredEnv('E2E_VALID_USER_EMAIL'),
        userName: requiredEnv('E2E_VALID_USER_USERNAME'),
        password: requiredEnv('E2E_VALID_USER_PASSWORD'),
    },

    invalidUser: {
        email: 'test@test.com',
        userName: 'qa',
        password: 'testestest',
    },
} as const;


export const routes = {
    welcome: '/welcome',
    login: '/login',
    passwordRequest: '/password-request',
    registration: '/register-account',
    home: '/accounts',
    account: '/accounts',
    transferMoney: '/accounts/transfer-money',
    accountMaintenance: '/accounts/maintenance',
    applyNewAccount: '/accounts/account-apply',
} as const;


export const errorHandling = {
    errormsg: {
        missingUsername: 'username or email is required',
        invalid: 'login failed',
    },
} as const;

export const transactionFilters = {
    noMatch: 'E2ENoSuchTransactionKeyword',
} as const;

export const transfers = {
    cent: '0.01',
    formattedCent: '$0.01',
    controlledAmount: '1',
    formattedControlledAmount: '$1.00',
} as const;

export const accountApplication = {
    nicknamePrefix: 'E2E-Account',
    accountType: 'Checking',
} as const;
