import { faker } from '@faker-js/faker/locale/de';

import type { Seed } from '../seed.ts';

import { EmploymentData, User } from 'database/models';

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      // Get all users with employment data
      const employmentData = await EmploymentData.findAll({ transaction });

      if (employmentData.length === 0) {
        console.log(
          'No employment data found. Please run employment-data seeder first.'
        );
        return;
      }

      console.log(
        `Creating contract data for ${employmentData.length} users...`
      );

      const contractDataArray = [];
      const salaryHistoryArray = [];
      const contractDocumentsArray = [];

      for (const employment of employmentData) {
        // Base salary based on employment type
        let baseSalary;
        let hourlyRate = null;
        let compensationType: 'bonus_based' | 'hourly' | 'salary' = 'salary';

        switch (employment.employment_type) {
          case 'apprentice':
            baseSalary = faker.number.int({ min: 10000, max: 18000 });
            compensationType = 'salary';
            break;
          case 'full_time':
            baseSalary = faker.number.int({ min: 45000, max: 120000 });
            compensationType = 'salary';
            break;
          case 'intern':
            baseSalary = faker.number.int({ min: 12000, max: 24000 });
            compensationType = 'salary';
            break;
          case 'mini_job':
            hourlyRate = faker.number.float({
              min: 12,
              max: 15,
              fractionDigits: 2,
            });
            baseSalary = null;
            compensationType = 'hourly';
            break;
          case 'midi_job':
            hourlyRate = faker.number.float({
              min: 12,
              max: 18,
              fractionDigits: 2,
            });
            baseSalary = faker.number.int({ min: 6000, max: 17500 }); // Midijob salary range
            compensationType = 'salary';
            break;
          case 'part_time':
            baseSalary = faker.number.int({ min: 25000, max: 60000 });
            compensationType = 'salary';
            break;
          case 'working_student':
            hourlyRate = faker.number.float({
              min: 12,
              max: 20,
              fractionDigits: 2,
            });
            baseSalary = null;
            compensationType = 'hourly';
            break;
          case 'freelancer':
            hourlyRate = faker.number.float({
              min: 50,
              max: 150,
              fractionDigits: 2,
            });
            baseSalary = null;
            compensationType = 'hourly';
            break;
          default:
            baseSalary = faker.number.int({ min: 40000, max: 80000 });
            compensationType = 'salary';
        }

        const contractData = {
          user_id: employment.user_id,
          contract_start_date: employment.start_date,
          contract_end_date:
            employment.contract_type === 'fixed_term' || employment.contract_type === 'freelance_contract'
              ? faker.date.future({ years: 2 }).toISOString().split('T')[0]
              : null,

          working_hours_model: faker.helpers.weightedArrayElement([
            { value: 'fixed', weight: 20 },
            { value: 'flextime', weight: 50 },
            { value: 'trust_based', weight: 20 },
            { value: 'shift_work', weight: 5 },
            { value: 'part_time', weight: 5 },
          ]),

          weekly_hours:
            employment.employment_type === 'full_time'
              ? 40
              : employment.employment_type === 'part_time'
                ? faker.number.int({ min: 20, max: 30 })
                : employment.employment_type === 'mini_job'
                  ? 10
                  : employment.employment_type === 'midi_job'
                    ? faker.number.int({ min: 12, max: 20 })
                    : employment.employment_type === 'freelancer'
                      ? faker.number.int({ min: 10, max: 40 })
                      : 20,

          daily_hours: faker.helpers.maybe(() => 8, { probability: 0.5 }),
          flexible_hours: faker.datatype.boolean(0.6),

          compensation_type: compensationType,
          annual_salary: baseSalary,
          hourly_rate: hourlyRate,
          currency: 'EUR',

          bonus_eligible: faker.datatype.boolean(0.4),
          bonus_percentage: faker.datatype.boolean(0.4)
            ? faker.number.int({ min: 5, max: 20 })
            : null,
          bonus_target_amount: null,

          collective_agreement: faker.helpers.maybe(
            () =>
              faker.helpers.arrayElement([
                'IG Metall',
                'Ver.di',
                'TV-L',
                'TVöD',
              ]),
            { probability: 0.3 }
          ),
          special_agreements: faker.helpers.maybe(
            () => [
              faker.helpers.arrayElement([
                'Dienstwagen',
                'Homeoffice',
                'Fortbildung',
              ]),
            ],
            { probability: 0.2 }
          ),

          has_nda: faker.datatype.boolean(0.8),
          has_non_compete: faker.datatype.boolean(0.3),

          created_at: new Date(),
          updated_at: new Date(),
        };

        contractDataArray.push(contractData);
      }

      // Bulk insert contract data first
      await queryInterface.bulkInsert(
        { tableName: 'contract_data' },
        contractDataArray,
        { transaction }
      );

      // Create salary history and documents for contracts (30% chance of having history)
      let contractIdCounter = 1; // Auto-increment simulation
      for (const contract of contractDataArray) {
        const hasSalaryHistory = faker.helpers.maybe(() => true, {
          probability: 0.3,
        });

        if (hasSalaryHistory && contract.annual_salary) {
          // Create 1-3 salary history entries
          const numEntries = faker.number.int({ min: 1, max: 3 });
          const contractStartDate = new Date(contract.contract_start_date);

          for (let i = 0; i < numEntries; i++) {
            // Each entry is 1 year apart
            const effectiveDate = new Date(contractStartDate);
            effectiveDate.setFullYear(effectiveDate.getFullYear() + (i + 1));

            salaryHistoryArray.push({
              contract_id: contractIdCounter,
              effective_date: effectiveDate.toISOString().split('T')[0],
              annual_salary: contract.annual_salary * (1 + (i + 1) * 0.03), // 3% increase per year
              hourly_rate: contract.hourly_rate,
              change_reason: faker.helpers.arrayElement([
                'annual_increase',
                'promotion',
                'market_adjustment',
                'performance',
              ]),
              notes: faker.helpers.maybe(() => faker.lorem.sentence(), {
                probability: 0.5,
              }),
              created_at: new Date(),
              updated_at: new Date(),
            });
          }
        }

        // Create contract documents (60% chance)
        const hasDocuments = faker.helpers.maybe(() => true, {
          probability: 0.6,
        });

        if (hasDocuments) {
          const docTypes = ['employment_contract', 'nda'];
          if (contract.has_non_compete) docTypes.push('non_compete');
          if (contract.collective_agreement)
            docTypes.push('collective_agreement');

          for (const docType of docTypes) {
            contractDocumentsArray.push({
              contract_id: contractIdCounter,
              document_type: docType,
              document_name: `${docType}_${contract.user_id}.pdf`,
              file_path: `/contracts/${contract.user_id}/${docType}.pdf`,
              upload_date: new Date(contract.contract_start_date),
              signed: faker.datatype.boolean(0.9),
              signature_date: faker.helpers.maybe(
                () =>
                  new Date(contract.contract_start_date)
                    .toISOString()
                    .split('T')[0],
                { probability: 0.9 }
              ),
              created_at: new Date(),
              updated_at: new Date(),
            });
          }
        }

        contractIdCounter++;
      }

      // Bulk insert salary history
      if (salaryHistoryArray.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'salary_history' },
          salaryHistoryArray,
          { transaction }
        );
      }

      // Bulk insert contract documents
      if (contractDocumentsArray.length > 0) {
        await queryInterface.bulkInsert(
          { tableName: 'contract_documents' },
          contractDocumentsArray,
          { transaction }
        );
      }

      console.log(
        `✓ Created ${contractDataArray.length} contract data entries`
      );
      console.log(
        `✓ Created ${salaryHistoryArray.length} salary history entries`
      );
      console.log(
        `✓ Created ${contractDocumentsArray.length} contract documents`
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({
  context: { queryInterface, sequelize },
}) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        { tableName: 'contract_documents' },
        null,
        {
          transaction,
        }
      );
      await queryInterface.bulkDelete({ tableName: 'salary_history' }, null, {
        transaction,
      });
      await queryInterface.bulkDelete({ tableName: 'contract_data' }, null, {
        transaction,
      });
    });
    console.log(
      'Deleted all contract data, salary history, and contract documents'
    );
  } catch (error) {
    console.error(error);
    throw error;
  }
};
