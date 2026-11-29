import { User } from 'database/models/user';

export async function down({ context: { sequelize } }) {
  // Entferne goal-agreement Modul von allen Usern
  await sequelize.query(`
    UPDATE users 
    SET modules = array_remove(modules, 'goal-agreement')
    WHERE 'goal-agreement' = ANY(modules)
  `);
}

export async function up({ context: { sequelize } }) {
  // Füge goal-agreement Modul zu allen Usern hinzu, die es noch nicht haben
  await sequelize.query(`
    UPDATE users 
    SET modules = array_append(modules, 'goal-agreement')
    WHERE NOT ('goal-agreement' = ANY(modules))
  `);
}
