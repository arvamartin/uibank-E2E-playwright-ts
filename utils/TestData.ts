import { requiredEnv } from './config';


export const users = {
    validUser: {
        get email() {
            return requiredEnv('E2E_VALID_USER_EMAIL');
        },
        get userName() {
            return requiredEnv('E2E_VALID_USER_USERNAME');
        },
        get password() {
            return requiredEnv('E2E_VALID_USER_PASSWORD');
        },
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
    loans: '/loans',
    loanLookup: '/loans/lookup',
    loanDetails: '/loans/detailView',
} as const;

export const loanLookupData = {
    missingLoanId: 'e2e-unknown-loan-initial',
    retryLoanId: 'e2e-unknown-loan-retry',
    noMatchMessage: "We weren't able to locate a matching loan ID.",
    retryMessage: 'Double check your loan ID and try again!',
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
    invalidAmounts: {
        empty: '',
        zero: '0',
        negative: '-1',
    },
} as const;

export const accountApplication = {
    nicknamePrefix: 'E2E-Account',
    accountType: 'Checking',
} as const;
