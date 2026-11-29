import {
  DB_DEV_NAME,
  DB_DEV_PASSWORD,
  DB_DEV_USERNAME,
  DB_PROD_NAME,
  DB_PROD_PASSWORD,
  DB_PROD_USERNAME,
  DB_TEST_NAME,
  DB_TEST_PASSWORD,
  DB_TEST_USERNAME,
} from './secrets';

const database_dev = DB_DEV_NAME;
const username_dev = DB_DEV_USERNAME;
const password_dev = DB_DEV_PASSWORD;

const database_test = DB_TEST_NAME;
const username_test = DB_TEST_USERNAME;
const password_test = DB_TEST_PASSWORD;

const database_prod = DB_PROD_NAME;
const username_prod = DB_PROD_USERNAME;
const password_prod = DB_PROD_PASSWORD;

export default {
  development: {
    database: database_dev,
    username: username_dev,
    password: password_dev,
    host: '127.0.0.1',
    dialect: 'postgres',
    minifyAliases: true,
    logging: false,
    define: {
      underscored: true,
      timestamps: 'true',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
  test: {
    database: database_test,
    username: username_test,
    password: password_test,
    host: '127.0.0.1',
    dialect: 'postgres',
    minifyAliases: true,
    logging: false,
    define: {
      underscored: true,
      timestamps: 'true',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
  production: {
    database: database_prod,
    username: username_prod,
    password: password_prod,
    host: '127.0.0.1',
    dialect: 'postgres',
    minifyAliases: true,
    logging: false,
    define: {
      underscored: true,
      timestamps: 'true',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
};
