import { SEED_COUNT } from 'config/secrets';
import { SEED_AMOUNT_MB } from 'config/secrets';

const date = new Date();
import { faker } from '@faker-js/faker';
import degrees from 'database/seeders/data/raw/degrees.json';
import universities from 'database/seeders/data/raw/universities.json';
import user_raw_data from 'database/seeders/data/raw/mockdata.json';
import user_raw_data_small from 'database/seeders/data/raw/mockdata_small.json';

// Use the same logic as mb_users.ts to determine the number of profiles
const seedAmountMB = (SEED_AMOUNT_MB as 'large' | 'small') || 'small';
const applied_raw_data = seedAmountMB === 'large' ? user_raw_data : user_raw_data_small;
// Subtract 1 because the array includes index 0 (which is usually empty/null)
const count = applied_raw_data.length - 1;

type CVCertificate = ReturnType<typeof createCertificate>;
type CVEducation = ReturnType<typeof createEducation>;
type CVLife = ReturnType<typeof createLife>;
type CVPosition = ReturnType<typeof createPosition>;
type CVProject = ReturnType<typeof createProject>;

export const cvData = [];
export const cvEntryChildren = [];
export const cv_positions: CVPosition[] = [];
export const cv_projects: CVProject[] = [];
export const cv_education: CVEducation[] = [];
export const cv_certificates: CVCertificate[] = [];
export const cv_life: CVLife[] = [];

for (let i = 0; i < count; i++) {
  // Set seed for consistent data generation per profile
  faker.seed(i + 1);
  
  const newCVEntry = createCV({ cv_id: i + 1, profile_id: i + 1 });
  cvData.push(newCVEntry);

  const positionsCount = faker.number.int({
    min: 1,
    max: 4,
  });
  const educationCount = faker.number.int({
    min: 1,
    max: 3,
  });
  const certificatesCount = faker.number.int({
    min: 1,
    max: 3,
  });
  const projectsCount = faker.number.int({
    min: 1,
    max: 3,
  });
  const lifeCount = faker.number.int({
    min: 0,
    max: 1,
  });

  for (let j = 0; j < positionsCount; j++) {
    cv_positions.push(createPosition({ cv_id: i + 1 }));
  }

  for (let k = 0; k < educationCount; k++) {
    cv_education.push(createEducation({ cv_id: i + 1 }));
  }

  for (let l = 0; l < certificatesCount; l++) {
    cv_certificates.push(createCertificate({ cv_id: i + 1 }));
  }

  for (let m = 0; m < lifeCount; m++) {
    cv_life.push(createLife({ cv_id: i + 1 }));
  }

  for (let n = 0; n < projectsCount; n++) {
    cv_projects.push(createProject({ cv_id: i + 1 }));
  }
}

function createCertificate({ cv_id }: { cv_id: number }) {
  const date_start = getDateStart();
  return {
    cv_id,
    institution: getInstitution(),
    title: getJobTitle(),
    description: getBuzzwords(),
    date_start: date_start,
    created_at: date,
    updated_at: date,
  };
}

function createCV({
  profile_id,
  cv_id,
}: {
  cv_id: number;
  profile_id: number;
}) {
  return {
    // cv_id,
    profile_id,
    created_at: date,
    updated_at: date,
  };
}
function createEducation({ cv_id }: { cv_id: number }) {
  const date_start = getDateStart();
  return {
    cv_id,
    institution: getInstitution(),
    // title: getJobTitle(), no title yet
    degree: getDegree(),
    grade: getGrade(),
    description: getBuzzwords(),
    date_start: date_start,
    date_end: getDateEnd(date_start),
    created_at: date,
    updated_at: date,
  };
}
function createLife({ cv_id }: { cv_id: number }) {
  const date_start = getDateStart();
  return {
    cv_id,
    title: getLifeTitle(),
    description: getBuzzwords(),
    date_start: date_start,
    created_at: date,
    updated_at: date,
  };
}

function createPosition({ cv_id }: { cv_id: number }) {
  const date_start = getDateStart();
  return {
    cv_id,
    company: getCompany(),
    title: getJobTitle(),
    description: getDescription(),
    tasks: getBuzzwords(),
    achievements: getBuzzwords(),
    date_start: date_start,
    date_end: getDateEnd(date_start),
    created_at: date,
    updated_at: date,
  };
}

function createProject({ cv_id }: { cv_id: number }) {
  const date_start = getDateStart();
  return {
    cv_id,
    title: getJobTitle(),
    description: getDescription(),
    date_start: date_start,
    date_end: getDateEnd(date_start),
    created_at: date,
    updated_at: date,
  };
}

function getBuzzwords(probability = 0.6) {
  return faker.helpers.maybe(() => faker.company.buzzPhrase(), {
    probability: probability,
  });
}

function getCompany() {
  return faker.company.name();
}
function getDateEnd(date_start: Date) {
  return faker.helpers.maybe(
    // create end date or undefined in 10 % of cases
    () => faker.date.between({ from: date_start, to: '2022-11-01' }),
    { probability: 0.7 }
  );
}

function getDateStart(from = '2010-01-01', to = '2022-11-01') {
  return faker.date.between({ from, to });
}

function getDegree() {
  return faker.helpers.arrayElement(degrees);
}

function getDescription() {
  return faker.lorem.lines(faker.number.int({ min: 1, max: 3 }));
}

function getGrade() {
  return faker.helpers.arrayElement(['1', '2', '3', '4']);
}

function getInstitution() {
  return faker.helpers.arrayElement(universities);
}

function getJobTitle() {
  return faker.person.jobTitle();
}

function getLifeTitle() {
  return faker.helpers.arrayElement([
    'Parental Leave',
    'Sabbatical',
    'Founded a Startup',
    'Unemployed',
  ]);
}
