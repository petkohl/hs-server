import { sequelize, Sequelize } from 'database/models/index';
import { DataType } from 'sequelize-typescript';
import { SequelizeStorage, Umzug } from 'umzug';

const queryInterface = sequelize.getQueryInterface();

export const migrator = new Umzug({
  context: { queryInterface, sequelize, Sequelize, DataType },
  logger: {
    debug: console.log,
    warn: console.log,
    error: console.error,
    info: (entry) => {
      const eventMessages = {
        reverted: `reverted ${entry.name} in ${entry.durationSeconds} seconds`,
        migrated: `migrated ${entry.name} in ${entry.durationSeconds} seconds`,
      };

      const message = eventMessages[entry.event as keyof typeof eventMessages];
      if (message) {
        console.log(message);
      }
    },
  },
  migrations: {
    glob: [
      'migrations/*.ts',
      { cwd: import.meta.dirname, ignore: ['**/template.ts'] },
    ],
  },
  storage: new SequelizeStorage({
    sequelize,
    modelName: 'UmzugMigrations',
  }),
});

migrator.runAsCLI().then(() => process.exit(0));

export type Migration = typeof migrator._types.migration;
