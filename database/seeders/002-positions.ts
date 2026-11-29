import type { Seed } from 'database/seed';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  const positions = [];
  
  // Generate 201 positions with titles
  const positionTitles = [
    'Software Engineer', 'Senior Software Engineer', 'Lead Software Engineer',
    'Product Manager', 'Senior Product Manager', 'Product Owner',
    'UX Designer', 'UI Designer', 'UX/UI Designer',
    'Data Analyst', 'Data Scientist', 'Data Engineer',
    'DevOps Engineer', 'System Administrator', 'Network Administrator',
    'QA Engineer', 'Test Automation Engineer', 'QA Lead',
    'Scrum Master', 'Agile Coach', 'Project Manager',
    'Business Analyst', 'Requirements Engineer', 'Process Manager',
    'HR Manager', 'Recruiter', 'HR Business Partner',
    'Marketing Manager', 'Content Manager', 'Social Media Manager',
    'Sales Manager', 'Account Manager', 'Sales Representative',
    'Customer Success Manager', 'Support Engineer', 'Technical Support',
    'Finance Manager', 'Controller', 'Accountant',
    'Legal Counsel', 'Compliance Officer', 'IT Security Specialist',
    'Backend Developer', 'Frontend Developer', 'Full Stack Developer',
    'Mobile Developer', 'iOS Developer', 'Android Developer',
    'Team Lead', 'Department Head', 'Director',
    'VP Engineering', 'VP Product', 'VP Sales',
    'Chief Technology Officer', 'Chief Product Officer', 'Chief Executive Officer',
  ];

  // Create 201 positions by cycling through titles and adding numbers
  for (let i = 1; i <= 201; i++) {
    const baseTitle = positionTitles[(i - 1) % positionTitles.length];
    const suffix = Math.floor((i - 1) / positionTitles.length);
    const position_title = suffix > 0 ? `${baseTitle} ${suffix + 1}` : baseTitle;
    
    positions.push({
      position_id: i,
      position_title,
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert({ tableName: 'positions' }, positions, {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete({ tableName: 'positions' }, null, {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

