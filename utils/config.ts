import dotenv from 'dotenv';

dotenv.config();


export const urls = {
    dev: 'https://dev-uibank.uipath.com',
    qa: 'https://qa-uibank.uipath.com',
    prod: 'https://uibank.uipath.com',
} as const;

type Environment = keyof typeof urls;

const env: Environment =
    parseEnvironment(process.env.ENV);


export const baseUrl = urls[env];


function parseEnvironment(value: string | undefined): Environment {
    if (!value) {
        return 'prod';
    }

    if (value in urls) {
        return value as Environment;
    }

    throw new Error(`Unsupported ENV "${value}". Expected one of: ${Object.keys(urls).join(', ')}`);
}


export const requiredEnv = (name: string): string => {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
};
