import type { Seed } from 'database/seed';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface JobPostingJson {
  'JobID': string;
  'Stellentyp': string;
  'Tätigkeitsbereich': string;
  'Job Title': string;
  'Stadt': string;
  'Ort, Gesellschaft': string;
  'Link': string;
  'Organization Logo': string;
  'Organization Code 1': string;
  'Aufgaben': string;
  'Qualifikationen': string;
  'Benefits': string;
  'Posting Date'?: number;
  'Status'?: string;
}

export const up: Seed = async ({ context: { queryInterface, sequelize } }) => {
  // Read JSON data
  const jsonPath = join(__dirname, 'data', 'raw', 'job_postings.json');
  const jsonData = JSON.parse(readFileSync(jsonPath, 'utf-8')) as JobPostingJson[];

  // Get all positions to match job titles
  const [positions] = await sequelize.query(
    `SELECT position_id, position_title FROM positions ORDER BY position_id`
  ) as [{ position_id: number; position_title: string }[]];

  // Create a map of position titles to position_ids
  const positionMap = new Map<string, number>();
  positions.forEach((pos) => {
    positionMap.set(pos.position_title.toLowerCase(), pos.position_id);
  });

  // Get or create a default position for unmatched titles
  const getPositionId = (jobTitle: string): number => {
    const normalizedTitle = jobTitle.toLowerCase();
    // Try exact match first
    if (positionMap.has(normalizedTitle)) {
      return positionMap.get(normalizedTitle)!;
    }
    // Try partial match
    for (const [title, id] of positionMap.entries()) {
      if (normalizedTitle.includes(title) || title.includes(normalizedTitle)) {
        return id;
      }
    }
    // Default to first position if no match found
    return positions[0]?.position_id || 1;
  };

  // Map employment type category to employment_type enum
  const mapEmploymentType = (stellentyp: string): 'full_time' | 'part_time' | 'contract' | 'internship' | 'temporary' => {
    const lower = stellentyp.toLowerCase();
    if (lower.includes('teilzeit') || lower.includes('part')) return 'part_time';
    if (lower.includes('praktikum') || lower.includes('internship')) return 'internship';
    if (lower.includes('befristet') || lower.includes('temporary')) return 'temporary';
    if (lower.includes('vertrag') || lower.includes('contract')) return 'contract';
    return 'full_time';
  };

  // Map status from JSON to database status
  const mapStatus = (status: string | undefined): 'preparation' | 'online' | 'offline' | 'archived' => {
    if (!status) return 'online'; // Default to online for published job postings
    const lower = status.toLowerCase();
    // "new listing" means the job is newly published and should be online
    if (lower.includes('new listing') || lower.includes('online') || lower.includes('active')) return 'online';
    if (lower.includes('offline') || lower.includes('inactive')) return 'offline';
    if (lower.includes('archived')) return 'archived';
    // Default to online for any other status (since these are real job postings)
    return 'online';
  };

  // Convert Excel date number to Date object
  const excelDateToDate = (excelDate: number | undefined): Date | null => {
    if (!excelDate) return null;
    // Excel dates are days since 1900-01-01
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000);
    return date;
  };

  const jobPostings = [];

  for (let i = 0; i < jsonData.length; i++) {
    const data = jsonData[i];
    
    const positionId = getPositionId(data['Job Title'] || '');
    const publishedDate = excelDateToDate(data['Posting Date']);
    const deadlineDate = publishedDate ? new Date(publishedDate.getTime() + 90 * 24 * 60 * 60 * 1000) : null; // 90 days after publish

    // Set 90% of job postings to "online" status
    // Use index modulo to distribute evenly: every 10th one gets a different status
    let status: 'preparation' | 'online' | 'offline' | 'archived';
    if (i % 10 === 0) {
      // 10% get other statuses (preparation, offline, archived)
      const statusOptions: Array<'preparation' | 'offline' | 'archived'> = ['preparation', 'offline', 'archived'];
      status = statusOptions[i % statusOptions.length];
    } else {
      // 90% get "online" status
      status = 'online';
    }

    jobPostings.push({
      job_posting_id: i + 1,
      position_id: positionId,
      title: data['Job Title'] || '',
      description: data['Aufgaben'] || null,
      requirements: data['Qualifikationen'] || null,
      location: data['Stadt'] || null,
      job_id: data['JobID'] || null,
      employment_type_category: data['Stellentyp'] || null,
      department: data['Tätigkeitsbereich'] || null,
      city: data['Stadt'] || null,
      location_details: data['Ort, Gesellschaft'] || null,
      external_link: data['Link'] || null,
      organization_logo: data['Organization Logo'] || null,
      organization_code: data['Organization Code 1'] || null,
      benefits: data['Benefits'] || null,
      employment_type: mapEmploymentType(data['Stellentyp'] || ''),
      status: status,
      published_at: publishedDate,
      application_deadline: deadlineDate,
      created_by: 2, // HR User 2
      hr_manager_id: 2, // HR User 2 manages these job postings
      company_id: 1, // Company 1
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert({ tableName: 'job_postings' }, jobPostings, {
        transaction,
      });
      
      // Synchronisiere die Sequenz mit dem maximalen job_posting_id
      // PostgreSQL erstellt automatisch eine Sequenz mit dem Namen: tablename_columnname_seq
      await sequelize.query(
        `SELECT setval('job_postings_job_posting_id_seq', (SELECT MAX(job_posting_id) FROM job_postings), true)`,
        { transaction }
      );
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const down: Seed = async ({ context: { queryInterface, sequelize } }) => {
  try {
    await sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete({ tableName: 'job_postings' }, null, {
        transaction,
      });
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};

