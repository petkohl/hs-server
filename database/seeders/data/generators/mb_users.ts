import { faker } from '@faker-js/faker';
import user_raw_data from 'database/seeders/data/raw/mockdata.json';
import user_raw_data_small from 'database/seeders/data/raw/mockdata_small.json';
import hashPassword from 'helpers/hashPassword';

const employee_modules = ['dashboard', 'profile', 'goal-agreement'];
const hr_modules = [
  'dashboard',
  'profile',
  'profiles',
  'goal-agreement-configurator',
  'myOPC',
  'reporting',
];

const HASHED_PASSWORD = hashPassword('secret');
function generateDataPoint({ id, user }) {
  faker.seed(id); // keep login data when performing rollback
  // let company_id = faker.helpers.arrayElement([1, 2, 3]);
  // if (id <= 3) company_id = id;

  // console.log(user);

  const company_id = user.company_id;
  const email = user.email;
  const kind = user.kind;

  let modules = employee_modules;
  if (kind === 'hr') modules = hr_modules;

  const gender = user.gender;
  const first_name = user.first_name;
  const last_name = user.last_name;

  let theme = faker.helpers.arrayElement(['dark', 'light']);
  if (id <= 20) theme = 'light';

  const language = faker.helpers.arrayElement(['de', 'en']);
  const left_drawer = faker.helpers.arrayElement(['open', 'collapsed']);
  const show_help = faker.datatype.boolean();
  const level = user.level;
  const area = user.area;
  const structure_code = user.structure_code;
  const manager_id = user.manager_id;

  const date = new Date();
  return {
    user: {
      company_id,
      manager_id,
      email,
      password: HASHED_PASSWORD,
      first_name,
      last_name,
      kind,
      gender,
      level,
      area,
      structure_code,
      // company_code,
      // plant_1,
      // plant_2,
      modules,
      created_at: date,
      updated_at: date,
    },
    preferences: {
      user_id: id,
      theme,
      language,
      left_drawer,
      show_help,
      created_at: date,
      updated_at: date,
    },
    profile: {
      user_id: id,
      has_profile_pdf: false,
      pdf_filename: null,
      pdf_position_preference: 'top',
      created_at: date,
      updated_at: date,
    },
    avatar: {
      user_id: id,
      filename: faker.image.avatar(),
      type: 'image',
      initials: first_name[0].concat(last_name[0]),
      user_color: faker.color.rgb(),
      created_at: date,
      updated_at: date,
    },
  };
}

function generateUsers(amount: 'large' | 'small' = 'small') {
  const data = [];
  const applied_raw_data =
    amount === 'large' ? user_raw_data : user_raw_data_small;
  for (let i = 1; i < applied_raw_data.length; i++) {
    const id = i;
    // process.stdout.write('Generating data point # ' + id + '\r');
    const newEntry = generateDataPoint({ id, user: applied_raw_data[id] });
    // Ensure ~20% of users are assigned to company_id 3 (ids divisible by 5)
    if (id % 5 === 0) {
      newEntry.user.company_id = 3;
    }
    if (data.some((entry) => entry.user.email === newEntry.user.email)) {
      newEntry.user.email = ''.concat(
        'dup_',
        id.toString(),
        '_',
        newEntry.user.email
      );
    }
    data.push(newEntry);
  }
  return data;
}

export default generateUsers;
