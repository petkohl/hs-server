import dotenv from 'dotenv';
dotenv.config({ path: `${import.meta.dirname}/config.env` });

export const NODE_ENV = process.env.NODE_ENV;
export const PORT = process.env.NODE_ENV;
export const PASSPORT_SECRET = process.env.PASSPORT_SECRET;
export const COOKIE_MAX_AGE = process.env.COOKIE_MAX_AGE;

export const DB_DEV_NAME = process.env.DB_DEV_NAME;
export const DB_DEV_USERNAME = process.env.DB_DEV_USERNAME;
export const DB_DEV_PASSWORD = process.env.DB_DEV_PASSWORD;

export const DB_TEST_NAME = process.env.DB_TEST_NAME;
export const DB_TEST_USERNAME = process.env.DB_TEST_USERNAME;
export const DB_TEST_PASSWORD = process.env.DB_TEST_PASSWORD;

export const DB_PROD_NAME = process.env.DB_PROD_NAME;
export const DB_PROD_USERNAME = process.env.DB_PROD_USERNAME;
export const DB_PROD_PASSWORD = process.env.DB_PROD_PASSWORD;

export const SMTP_HOST = process.env.SMTP_HOST;
export const SMTP_PORT = process.env.SMTP_PORT;
export const SMTP_EMAIL = process.env.SMTP_EMAIL;
export const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
export const FROM_EMAIL = process.env.FROM_EMAIL;
export const FROM_NAME = process.env.FROM_NAME;
export const AWS_BUCKET_REGION = process.env.AWS_BUCKET_REGION;
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME;
export const AWS_ACCESS_KEY = process.env.AWS_ACCESS_KEY;
export const AWS_SECRET_KEY = process.env.AWS_SECRET_KEY;
export const SEED_COUNT = process.env.SEED_COUNT;
export const SEED_AMOUNT_MB = process.env.SEED_AMOUNT_MB;
export const CHATGPT_SECRET_KEY = process.env.CHATGPT_SECRET_KEY;
export const CHATGPT_ORG_ID = process.env.CHATGPT_ORG_ID;
export const TEST_MAIL = process.env.TEST_MAIL;
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
export const STRIPE_PUBLISHABLE_KEY = process.env.STRIPE_PUBLISHABLE_KEY;
