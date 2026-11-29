import { faker } from '@faker-js/faker';
const date = new Date();

async function generateJunctionArray({
  entity_a, // entity which we iterate over
  entity_b, // entity which is added
  entity_a_id, // id of entity a
  entity_b_id, // id of entity b
  min, // minimum number of entity b entries, 0 = no entry added
  max, // maximum number of entity b entries
  transaction,
}) {
  const entity_a_data = await entity_a.findAll({ transaction });
  const count = await entity_b.count({ transaction });

  // console.log(`📊 Found ${entity_a_data.length} ${entity_a.name} records`);
  // console.log(`📊 Found ${count} ${entity_b.name} records`);

  if (entity_a_data.length === 0) {
    console.log(`❌ No ${entity_a.name} records found!`);
    return [];
  }

  if (count === 0) {
    console.log(`❌ No ${entity_b.name} records found!`);
    return [];
  }

  const output = [];
  entity_a_data.forEach((entry: { [x: string]: any }) => {
    const random_iteration_count = faker.number.int({ min, max }); // 0 or random number of skills
    if (random_iteration_count === 0) return;
    for (let i = 0; i < random_iteration_count; i++) {
      const random_id = faker.number.int({ min: 1, max: count }); // pick random id (duplicates might occur)
      const connection: any = {
        [entity_a_id]: entry[entity_a_id],
        [entity_b_id]: random_id,
        created_at: faker.date.between({
          from: '2020-01-01',
          to: date,
        }),
        updated_at: date,
      };

      output.push(connection);
    }
  });

  // console.log(`✅ Generated ${output.length} connections`);
  return output;
}

export default generateJunctionArray;
