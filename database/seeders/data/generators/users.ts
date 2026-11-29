import { faker } from '@faker-js/faker';
import hashPassword from 'helpers/hashPassword';

// only MB for MB-specific usecase
const mail_domains = ['dummy', 'mb', 'mb', 'mb', 'gmail'];

const employee_modules = ['dashboard', 'profile', 'goal-agreement'];
const hr_modules = [
  'dashboard',
  'profile',
  'profiles',
  'goal-agreement-configurator',
  'myOPC',
  'reporting',
];

function generateDataPoint({ id }) {
  faker.seed(id); // keep login data when performing rollback
  // let company_id = faker.helpers.arrayElement([1, 2, 3]);
  // if (id <= 3) company_id = id;
  const company_id = 1; // keep it simple

  let kind = 'employee';
  if (id <= 10) kind = 'hr'; // first 10 users are HR

  let modules = employee_modules;
  if (kind === 'hr') modules = hr_modules;

  const gender = faker.person.sexType();
  const first_name = faker.person.firstName(gender);
  const last_name = faker.person.lastName();
  let email = `${first_name}.${last_name}@${mail_domains[company_id]}.com`;

  if (company_id === null) email = `${first_name}.${last_name}@gmx.de`;

  let theme = faker.helpers.arrayElement(['dark', 'light']);
  if (id <= 20) theme = 'light';
  const language = faker.helpers.arrayElement(['de', 'en']);
  const left_drawer = faker.helpers.arrayElement(['open', 'collapsed']);
  const show_help = faker.datatype.boolean();
  const level = faker.helpers.arrayElement([2, 3]);
  const structure_code = faker.helpers.arrayElement([
    'A00000000000000',
    'B00000000000000',
    'C00000000000000',
  ]);
  const company_code = faker.helpers.arrayElement(['2724', '0400', '0829']);
  const plant_1 = faker.helpers.arrayElement(['100', '010', '096']);
  const plant_2 = faker.helpers.arrayElement(['100', '010', '096']);

  const date = new Date();
  return {
    user: {
      company_id,
      email,
      password: hashPassword('secret'),
      first_name,
      last_name,
      kind,
      gender: gender,
      level,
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

function generateUsers(amount: number) {
  const data = [];
  for (let i = 0; i < amount; i++) {
    const id = i + 1;
    process.stdout.write('Generating data point # ' + id + '\r');
    const newEntry = generateDataPoint({ id });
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
