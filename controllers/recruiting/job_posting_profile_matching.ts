import { Company } from 'database/models/company';
import { Position } from 'database/models/position';
import { Preferences } from 'database/models/preferences';
import { CV } from 'database/models/profile/cv/cv';
import { CV_Education } from 'database/models/profile/cv/cv_education';
import { CV_Position } from 'database/models/profile/cv/cv_position';
import { CV_Project } from 'database/models/profile/cv/cv_project';
import { Profile } from 'database/models/profile/profile';
import { Skill } from 'database/models/profile/skill';
import { JobPosting } from 'database/models/recruiting/job_posting';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';
import { redisClient } from 'config/redis';
import ErrorResponse from 'utils/errorResponse';

interface MatchingScore {
  user: User;
  score: number;
  reasons: string[];
}

/**
 * Extract keywords from text for matching
 */
function extractKeywords(text: string | null | undefined): string[] {
  if (!text) return [];
  
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3);
  
  return [...new Set(words)];
}

/**
 * Calculate text similarity based on keyword overlap
 */
function calculateTextSimilarity(
  text1: string | null | undefined,
  text2: string | null | undefined
): number {
  if (!text1 || !text2) return 0;
  
  const keywords1 = extractKeywords(text1);
  const keywords2 = extractKeywords(text2);
  
  if (keywords1.length === 0 || keywords2.length === 0) return 0;
  
  const intersection = keywords1.filter(k => keywords2.includes(k)).length;
  const unionSet = new Set([...keywords1, ...keywords2]);
  const union = unionSet.size;
  
  return union > 0 ? intersection / union : 0;
}

/**
 * Extract skills from job posting text
 */
function extractSkillsFromJobPosting(jobPosting: JobPosting): string[] {
  const text = `${jobPosting.title || ''} ${jobPosting.description || ''} ${jobPosting.requirements || ''}`.toLowerCase();
  // Common technical skills keywords
  const skillKeywords = [
    'javascript', 'python', 'java', 'typescript', 'react', 'angular', 'vue',
    'node', 'sql', 'mongodb', 'postgresql', 'aws', 'azure', 'docker', 'kubernetes',
    'agile', 'scrum', 'project management', 'leadership', 'communication',
    'analytics', 'data analysis', 'machine learning', 'ai', 'design', 'ux', 'ui'
  ];
  
  const foundSkills: string[] = [];
  skillKeywords.forEach(skill => {
    if (text.includes(skill)) {
      foundSkills.push(skill);
    }
  });
  
  return foundSkills;
}

/**
 * Get default weights for HR job posting matching
 */
function getDefaultHRWeights() {
  return {
    skills: 0.35,
    department: 0.20,
    textSimilarity: 0.20,
    location: 0.15,
    level: 0.10,
  };
}

/**
 * Normalize weights to ensure they sum to 1.0
 */
function normalizeWeights(weights: {
  skills?: number;
  department?: number;
  textSimilarity?: number;
  location?: number;
  level?: number;
}): {
  skills: number;
  department: number;
  textSimilarity: number;
  location: number;
  level: number;
} {
  const defaults = getDefaultHRWeights();
  const normalized = {
    skills: weights.skills ?? defaults.skills,
    department: weights.department ?? defaults.department,
    textSimilarity: weights.textSimilarity ?? defaults.textSimilarity,
    location: weights.location ?? defaults.location,
    level: weights.level ?? defaults.level,
  };

  const sum = Object.values(normalized).reduce((a, b) => a + b, 0);
  if (sum > 0) {
    Object.keys(normalized).forEach((key) => {
      normalized[key as keyof typeof normalized] /= sum;
    });
  }

  return normalized;
}

/**
 * Get weight for a specific skill
 */
function getSkillWeight(
  skillTitle: string,
  skillWeights?: Array<{ skill_title: string; weight: number }>
): number {
  if (!skillWeights || skillWeights.length === 0) return 1.0;
  const skillWeight = skillWeights.find((sw) => 
    sw.skill_title.toLowerCase() === skillTitle.toLowerCase()
  );
  return skillWeight ? skillWeight.weight : 0.5;
}

/**
 * Get weight for a specific department
 */
function getDepartmentWeight(
  department: string,
  departmentWeights?: Array<{ department: string; weight: number }>
): number {
  if (!departmentWeights || departmentWeights.length === 0) return 1.0;
  const deptWeight = departmentWeights.find((dw) => dw.department === department);
  return deptWeight ? deptWeight.weight : 0.5;
}

/**
 * Get weight for a specific location
 */
function getLocationWeight(
  location: string,
  city: string,
  locationWeights?: Array<{ location: string; weight: number }>
): number {
  if (!locationWeights || locationWeights.length === 0) return 1.0;
  const locWeight = locationWeights.find(
    (lw) => lw.location === location || lw.location === city
  );
  return locWeight ? locWeight.weight : 0.5;
}

/**
 * Get weight for a specific level
 */
function getLevelWeight(
  level: number,
  levelWeights?: Array<{ level: number; weight: number }>
): number {
  if (!levelWeights || levelWeights.length === 0) return 1.0;
  const levWeight = levelWeights.find((lw) => lw.level === level);
  return levWeight ? levWeight.weight : 0.5;
}

/**
 * Calculate location similarity score
 */
function calculateLocationScore(
  userStructureCode: string | undefined,
  jobLocation: string | undefined,
  jobCity: string | undefined
): number {
  if (!jobLocation && !jobCity) return 0;
  
  const userStructureCodeLower = (userStructureCode || '').toLowerCase();
  const jobLocationLower = (jobLocation || '').toLowerCase();
  const jobCityLower = (jobCity || '').toLowerCase();
  
  // Structure code match
  if (userStructureCodeLower && jobLocationLower) {
    const jobLocationParts = jobLocationLower.split(/[,\s]+/);
    if (jobLocationParts.some(part => part.includes(userStructureCodeLower) || userStructureCodeLower.includes(part))) {
      return 0.7;
    }
  }
  
  // Partial match
  if (userStructureCodeLower) {
    if (jobLocationLower.includes(userStructureCodeLower) || jobCityLower.includes(userStructureCodeLower) ||
        userStructureCodeLower.includes(jobLocationLower) || userStructureCodeLower.includes(jobCityLower)) {
      return 0.5;
    }
  }
  
  return 0;
}

/**
 * Calculate level matching score
 */
function calculateLevelScore(
  userLevel: number | undefined,
  jobTitle: string | undefined,
  jobDescription: string | undefined
): number {
  if (userLevel === undefined) return 0;
  
  const jobText = `${jobTitle || ''} ${jobDescription || ''}`.toLowerCase();
  
  const seniorKeywords = ['senior', 'lead', 'principal', 'head', 'director', 'manager', 'chief'];
  const juniorKeywords = ['junior', 'entry', 'assistant', 'intern', 'trainee'];
  const midKeywords = ['specialist', 'analyst', 'developer', 'engineer', 'consultant'];
  
  const hasSeniorKeyword = seniorKeywords.some(kw => jobText.includes(kw));
  const hasJuniorKeyword = juniorKeywords.some(kw => jobText.includes(kw));
  const hasMidKeyword = midKeywords.some(kw => jobText.includes(kw));
  
  if (userLevel <= 2) {
    if (hasJuniorKeyword) return 1.0;
    if (hasMidKeyword) return 0.8;
    if (hasSeniorKeyword) return 0.3;
  } else if (userLevel <= 4) {
    if (hasMidKeyword) return 1.0;
    if (hasSeniorKeyword) return 0.9;
    if (hasJuniorKeyword) return 0.4;
  } else {
    if (hasSeniorKeyword) return 1.0;
    if (hasMidKeyword) return 0.6;
    if (hasJuniorKeyword) return 0.2;
  }
  
  return 0.6;
}

/**
 * Calculate matching score for a profile based on job posting
 * Simplified: Only skills from job posting, text similarity, important keywords, and exclusion keywords
 */
function calculateProfileMatchingScore(
  jobPosting: JobPosting,
  user: User,
  userSkills: Skill[],
  userCVText: string,
  customWeights?: {
    skillWeights?: Array<{ skill_title: string; weight: number }>;
    importantKeywords?: string[];
    exclusionKeywords?: string[];
  }
): MatchingScore {
  let score = 0;
  const reasons: string[] = [];
  const maxScore = 100;
  
  const jobText = `${jobPosting.title || ''} ${jobPosting.description || ''} ${jobPosting.requirements || ''}`.toLowerCase();
  const userProfileText = userCVText.toLowerCase();
  
  // Check exclusion keywords first - if found in user profile, return low score
  if (customWeights && customWeights.exclusionKeywords && Array.isArray(customWeights.exclusionKeywords) && customWeights.exclusionKeywords.length > 0) {
    const hasExclusion = customWeights.exclusionKeywords.some(keyword => 
      userProfileText.includes(keyword.toLowerCase())
    );
    if (hasExclusion) {
      return {
        user,
        score: 0,
        reasons: ['Profil enthält Ausschlusskriterien'],
      };
    }
  }
  
  // 1. Skills matching: Check if user has skills that are required/weighted in job posting (max 80 points)
  if (userSkills.length > 0) {
    const hasWeightedSkills = customWeights && customWeights.skillWeights && Array.isArray(customWeights.skillWeights) && customWeights.skillWeights.length > 0;
    
    if (hasWeightedSkills) {
      // Use weighted skills matching
      let totalSkillScore = 0;
      let matchedSkills = 0;
      let totalWeight = 0;
      
      customWeights.skillWeights.forEach((jobSkillWeight) => {
        if (!jobSkillWeight || typeof jobSkillWeight.weight !== 'number' || jobSkillWeight.weight === 0) {
          return; // Skip invalid or zero-weight skills
        }
        
        if (!jobSkillWeight.skill_title || typeof jobSkillWeight.skill_title !== 'string') {
          return; // Skip skills without valid title
        }
        
        totalWeight += jobSkillWeight.weight;
        
        // Check if user has this skill
        const userHasSkill = userSkills.some(skill => 
          skill.title && skill.title.toLowerCase() === jobSkillWeight.skill_title.toLowerCase()
        );
        
        if (userHasSkill) {
          totalSkillScore += 1.0 * jobSkillWeight.weight;
          matchedSkills++;
        }
      });
      
      if (totalWeight > 0) {
        const skillScore = (totalSkillScore / totalWeight) * 80; // Max 80 points
        score += skillScore;
        
        if (matchedSkills > 0) {
          reasons.push(`${Math.round(matchedSkills)} geforderte Skill(s) vorhanden`);
        }
      }
    } else {
      // Fallback: Match user skills against job posting text (if no weights are set)
      let matchedSkills = 0;
      const matchedSkillTitles: string[] = [];
      
      userSkills.forEach((skill) => {
        if (!skill.title) return;
        
        const skillTitleLower = skill.title.toLowerCase();
        // Check if skill appears in job posting text
        if (jobText.includes(skillTitleLower)) {
          matchedSkills++;
          matchedSkillTitles.push(skill.title);
        } else {
          // Also check for partial matches (e.g., "blockchain" matches "blockchain technology")
          const skillWords = skillTitleLower.split(/\s+/);
          const hasPartialMatch = skillWords.some(word => 
            word.length > 3 && jobText.includes(word)
          );
          if (hasPartialMatch) {
            matchedSkills += 0.5;
            matchedSkillTitles.push(skill.title);
          }
        }
      });
      
      if (matchedSkills > 0) {
        // Calculate score based on matched skills (max 80 points)
        // Use a simple ratio: matched skills / total user skills, capped at 80
        const skillRatio = Math.min(matchedSkills / userSkills.length, 1.0);
        const skillScore = skillRatio * 80;
        score += skillScore;
        
        reasons.push(`${Math.round(matchedSkills)} relevante Skill(s) gefunden: ${matchedSkillTitles.slice(0, 3).join(', ')}${matchedSkillTitles.length > 3 ? '...' : ''}`);
      }
    }
  }
  
  // 2. Important keywords boost: Check if user profile contains important keywords (max 20 points)
  if (customWeights && customWeights.importantKeywords && Array.isArray(customWeights.importantKeywords) && customWeights.importantKeywords.length > 0) {
    let matchedKeywords = 0;
    customWeights.importantKeywords.forEach(keyword => {
      if (userProfileText.includes(keyword.toLowerCase())) {
        matchedKeywords++;
      }
    });
    
    if (matchedKeywords > 0) {
      const keywordScore = (matchedKeywords / customWeights.importantKeywords.length) * 20; // Max 20 points
      score += keywordScore;
      reasons.push(`${matchedKeywords} wichtige Schwerpunkte gefunden`);
    }
  }
  
  // Normalize score to 0-100
  const normalizedScore = Math.min(Math.round(score), maxScore);
  
  return {
    user,
    score: normalizedScore,
    reasons: reasons.length > 0 ? reasons : ['Grundlegende Übereinstimmung'],
  };
}

/**
 * Get matching options (extracted skills, departments, etc.) for a job posting
 * @route GET /api/v1/recruiting/:job_posting_id/matching-options
 * @access Private (HR only)
 */
export const getJobPostingMatchingOptions = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;
  
  // Verify HR has access
  const jobPosting = await JobPosting.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      [Op.or]: [
        { hr_manager_id: user.user_id },
        ...(user.company_id ? [{ company_id: user.company_id }] : []),
      ],
    },
  });
  
  if (!jobPosting) {
    return next(
      new ErrorResponse('Job posting not found or access denied', 404)
    );
  }
  
  // Extract skills from job posting
  const extractedSkills = extractSkillsFromJobPosting(jobPosting);
  
  // Get all available skills from database
  // Try to match extracted skills, but also get all skills for weighting
  const allSkills = await Skill.findAll({
    attributes: ['skill_id', 'title'],
    order: [['title', 'ASC']],
    limit: 200,
  });
  
  // Filter skills that match the job posting
  const jobText = `${jobPosting.title || ''} ${jobPosting.description || ''} ${jobPosting.requirements || ''}`.toLowerCase();
  const matchingSkills = allSkills.filter((skill: Skill) => {
    if (!skill.title) return false;
    const skillTitleLower = skill.title.toLowerCase();
    
    // Direct match: skill title appears in job text
    if (jobText.includes(skillTitleLower)) {
      return true;
    }
    
    // Partial match: individual words from skill title appear in job text
    const skillWords = skillTitleLower.split(/\s+/);
    const hasPartialMatch = skillWords.some(word => 
      word.length > 3 && jobText.includes(word)
    );
    if (hasPartialMatch) {
      return true;
    }
    
    // Check against extracted skills
    if (extractedSkills.some(extracted => skillTitleLower.includes(extracted) || extracted.includes(skillTitleLower))) {
      return true;
    }
    
    return false;
  });
  
  // Get unique departments from all job postings
  const departments = await JobPosting.findAll({
    attributes: ['department'],
    where: {
      department: { [Op.ne]: null },
      status: { [Op.ne]: 'archived' },
    },
    group: ['department'],
    raw: true,
  });
  
  // Get unique locations
  const locations = await JobPosting.findAll({
    attributes: ['location', 'city'],
    where: {
      status: { [Op.ne]: 'archived' },
      [Op.or]: [
        { location: { [Op.ne]: null } },
        { city: { [Op.ne]: null } },
      ],
    },
    raw: true,
  });
  
  const uniqueLocations = new Set<string>();
  locations.forEach((loc: any) => {
    if (loc.location) uniqueLocations.add(loc.location);
    if (loc.city) uniqueLocations.add(loc.city);
  });
  
  res.status(200).json({
    success: true,
    data: {
      skills: matchingSkills.map(s => ({ skill_id: s.skill_id, title: s.title })),
      jobPosting: {
        title: jobPosting.title,
        department: jobPosting.department,
        location: jobPosting.location,
        city: jobPosting.city,
      },
    },
  });
});

/**
 * Get matching weights for a job posting
 * @route GET /api/v1/recruiting/:job_posting_id/matching-weights
 * @access Private (HR only)
 */
export const getJobPostingMatchingWeights = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;
  
  // Verify HR has access
  const jobPosting = await JobPosting.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      [Op.or]: [
        { hr_manager_id: user.user_id },
        ...(user.company_id ? [{ company_id: user.company_id }] : []),
      ],
    },
  });
  
  if (!jobPosting) {
    return next(
      new ErrorResponse('Job posting not found or access denied', 404)
    );
  }
  
  // Get weights from job posting metadata (could be stored in a separate table or JSON field)
  // For now, we'll use a simple approach: store in a JSONB field on job_postings
  // Or we could create a separate table job_posting_matching_weights
  
  // For MVP, we'll return defaults and allow HR to set them
  const defaultWeights = getDefaultHRWeights();
  
  res.status(200).json({
    success: true,
    data: {
      skillWeights: jobPosting.matching_weights?.skillWeights || [],
      importantKeywords: jobPosting.matching_weights?.importantKeywords || [],
      exclusionKeywords: jobPosting.matching_weights?.exclusionKeywords || [],
    },
  });
});

/**
 * Update matching weights for a job posting
 * @route PUT /api/v1/recruiting/:job_posting_id/matching-weights
 * @access Private (HR only)
 */
export const updateJobPostingMatchingWeights = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;
  const {
    skillWeights,
    importantKeywords,
    exclusionKeywords,
  } = req.body;
  
  // Verify HR has access
  const jobPosting = await JobPosting.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      [Op.or]: [
        { hr_manager_id: user.user_id },
        ...(user.company_id ? [{ company_id: user.company_id }] : []),
      ],
    },
  });
  
  if (!jobPosting) {
    return next(
      new ErrorResponse('Job posting not found or access denied', 404)
    );
  }
  
  // Validate skill weights
  const validateWeightArray = (arr: any[], name: string) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (typeof item.weight !== 'number' || item.weight < 0 || item.weight > 1) {
        throw new Error(`${name} weight must be between 0 and 1`);
      }
    }
  };
  
  // Validate keywords arrays
  if (importantKeywords && !Array.isArray(importantKeywords)) {
    return next(new ErrorResponse('importantKeywords must be an array', 400));
  }
  if (exclusionKeywords && !Array.isArray(exclusionKeywords)) {
    return next(new ErrorResponse('exclusionKeywords must be an array', 400));
  }
  
  try {
    if (skillWeights) validateWeightArray(skillWeights, 'Skill');
  } catch (error: any) {
    return next(new ErrorResponse(error.message, 400));
  }
  
  // Update job posting with weights
  const currentWeights = jobPosting.matching_weights || {};
  const updatedWeights: any = {
    ...currentWeights,
  };
  
  if (skillWeights !== undefined) {
    updatedWeights.skillWeights = skillWeights;
  }
  if (importantKeywords !== undefined) {
    updatedWeights.importantKeywords = importantKeywords;
  }
  if (exclusionKeywords !== undefined) {
    updatedWeights.exclusionKeywords = exclusionKeywords;
  }
  
  await jobPosting.update({
    matching_weights: updatedWeights,
  });
  
  res.status(200).json({
    success: true,
    data: {
      skillWeights: updatedWeights.skillWeights || [],
      importantKeywords: updatedWeights.importantKeywords || [],
      exclusionKeywords: updatedWeights.exclusionKeywords || [],
    },
  });
});

/**
 * Get matched profiles for a job posting
 * @route GET /api/v1/recruiting/:job_posting_id/matched-profiles
 * @access Private (HR only)
 */
export const getMatchedProfiles = asyncHandler(async (req, res, next) => {
  try {
    const { job_posting_id } = req.params;
    const { user } = req;
    
    // Verify HR has access
    const jobPosting = await JobPosting.findOne({
      where: {
        job_posting_id: parseInt(job_posting_id),
        [Op.or]: [
          { hr_manager_id: user.user_id },
          ...(user.company_id ? [{ company_id: user.company_id }] : []),
        ],
      },
    });
    
    if (!jobPosting) {
      return next(
        new ErrorResponse('Job posting not found or access denied', 404)
      );
    }
    
    // Get weights for this job posting
    const customWeights = jobPosting.matching_weights || {
      skillWeights: [],
      importantKeywords: [],
      exclusionKeywords: [],
    };
    
    // Use company_id from user or job posting
    const companyId = user.company_id || jobPosting.company_id;
    
    if (!companyId) {
      return next(
        new ErrorResponse('Company ID is required for profile matching', 400)
      );
    }
    
    // Get all users in the company with profiles
    const companyUsers = await User.findAll({
    where: {
      company_id: companyId,
      kind: 'employee',
    },
    attributes: ['user_id', 'email', 'first_name', 'last_name', 'level', 'area', 'structure_code'],
    include: [
      {
        model: Profile,
        attributes: ['profile_id'],
        required: false,
        include: [
          {
            model: Skill,
            through: { attributes: [] },
            attributes: ['skill_id', 'title'],
            required: false,
          },
          {
            model: CV,
            attributes: ['cv_id'],
            required: false,
            include: [
              {
                model: CV_Position,
                attributes: ['title', 'description', 'company', 'tasks', 'achievements'],
                required: false,
                separate: true,
                include: [
                  {
                    model: CV_Project,
                    attributes: ['title', 'description', 'tasks', 'achievements'],
                    required: false,
                    separate: true,
                  },
                ],
              },
              {
                model: CV_Education,
                attributes: ['title', 'description', 'institution', 'degree'],
                required: false,
                separate: true,
              },
            ],
          },
        ],
      },
      {
        model: Company,
        attributes: ['company_id', 'name'],
        required: false,
      },
    ],
  });
  
  // Build CV text for each user
  const usersWithCVText = companyUsers
    .filter((u) => u.profile)
    .map((u) => {
      const cvTextParts: string[] = [];
      
      try {
        if (u.profile?.cv) {
          const { cv } = u.profile;
          
          if (cv.cv_positions && Array.isArray(cv.cv_positions)) {
            cv.cv_positions.forEach((pos: CV_Position) => {
              if (pos.title) cvTextParts.push(pos.title);
              if (pos.description) cvTextParts.push(pos.description);
              if (pos.company) cvTextParts.push(pos.company);
              if (pos.tasks) cvTextParts.push(pos.tasks);
              if (pos.achievements) cvTextParts.push(pos.achievements);
              
              if (pos.cv_projects && Array.isArray(pos.cv_projects)) {
                pos.cv_projects.forEach((proj: CV_Project) => {
                  if (proj.title) cvTextParts.push(proj.title);
                  if (proj.description) cvTextParts.push(proj.description);
                  if (proj.tasks) cvTextParts.push(proj.tasks);
                  if (proj.achievements) cvTextParts.push(proj.achievements);
                });
              }
            });
          }
          
          if (cv.cv_education && Array.isArray(cv.cv_education)) {
            cv.cv_education.forEach((edu: CV_Education) => {
              if (edu.title) cvTextParts.push(edu.title);
              if (edu.description) cvTextParts.push(edu.description);
              if (edu.institution) cvTextParts.push(edu.institution);
              if (edu.degree) cvTextParts.push(edu.degree);
            });
          }
        }
      } catch (error) {
        console.error('Error processing CV data for user', u.user_id, error);
      }
      
      return {
        user: u,
        cvText: cvTextParts.join(' '),
        skills: (u.profile?.skills && Array.isArray(u.profile.skills)) ? u.profile.skills : [],
      };
    });
  
  // Calculate matching scores
  const matchedProfiles: MatchingScore[] = usersWithCVText.map(({ user, cvText, skills }) => {
    try {
      return calculateProfileMatchingScore(
        jobPosting,
        user,
        skills,
        cvText,
        customWeights
      );
    } catch (error) {
      console.error(`Error calculating score for user ${user.user_id}:`, error);
      // Return a default low score if calculation fails
      return {
        user,
        score: 0,
        reasons: ['Fehler bei der Berechnung'],
      };
    }
  });
  
  // Sort by score and filter low matches
  const filteredAndSorted = matchedProfiles
    .filter((match) => match.score >= 10)
    .sort((a, b) => b.score - a.score);
  
    res.status(200).json({
      success: true,
      count: filteredAndSorted.length,
      data: filteredAndSorted.map((match) => {
        const userJson = match.user.toJSON();
        return {
          ...userJson,
          match_score: match.score,
          match_reasons: match.reasons,
          profile: userJson.profile || null,
          company: userJson.company || null,
        };
      }),
    });
  } catch (error) {
    console.error('Error in getMatchedProfiles:', error);
    return next(
      new ErrorResponse('Failed to get matched profiles', 500)
    );
  }
});
