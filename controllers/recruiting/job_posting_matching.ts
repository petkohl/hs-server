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
  jobPosting: JobPosting;
  score: number;
  reasons: string[];
}

/**
 * Extract keywords from text for matching
 */
function extractKeywords(text: string | null | undefined): string[] {
  if (!text) return [];
  
  // Convert to lowercase and split by common delimiters
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3); // Only words longer than 3 characters
  
  return [...new Set(words)]; // Remove duplicates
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
  
  // Calculate Jaccard similarity (intersection / union)
  const intersection = keywords1.filter(k => keywords2.includes(k)).length;
  const unionSet = new Set([...keywords1, ...keywords2]);
  const union = unionSet.size;
  
  return union > 0 ? intersection / union : 0;
}

/**
 * Calculate location similarity score
 */
function calculateLocationScore(
  userLocation: string | undefined,
  userStructureCode: string | undefined,
  jobLocation: string | undefined,
  jobCity: string | undefined
): number {
  if (!jobLocation && !jobCity) return 0;
  
  const userLocationLower = (userLocation || '').toLowerCase();
  const userStructureCodeLower = (userStructureCode || '').toLowerCase();
  const jobLocationLower = (jobLocation || '').toLowerCase();
  const jobCityLower = (jobCity || '').toLowerCase();
  
  // Exact match
  if (userLocationLower && (userLocationLower === jobLocationLower || userLocationLower === jobCityLower)) {
    return 1.0;
  }
  
  // Structure code match (e.g., same office/building)
  if (userStructureCodeLower && jobLocationLower) {
    // Extract potential structure codes from job location
    const jobLocationParts = jobLocationLower.split(/[,\s]+/);
    if (jobLocationParts.some(part => part.includes(userStructureCodeLower) || userStructureCodeLower.includes(part))) {
      return 0.7;
    }
  }
  
  // Partial match (contains)
  if (userLocationLower) {
    if (jobLocationLower.includes(userLocationLower) || jobCityLower.includes(userLocationLower) ||
        userLocationLower.includes(jobLocationLower) || userLocationLower.includes(jobCityLower)) {
      return 0.5;
    }
  }
  
  return 0;
}

/**
 * Calculate level matching score
 * Assumes level is a numeric value where higher = more senior
 * Matches jobs at same level or one level higher (career growth)
 */
function calculateLevelScore(
  userLevel: number | undefined,
  jobTitle: string | undefined,
  jobDescription: string | undefined
): number {
  if (userLevel === undefined) return 0;
  
  // Extract level indicators from job title/description
  const jobText = `${jobTitle || ''} ${jobDescription || ''}`.toLowerCase();
  
  // Seniority keywords
  const seniorKeywords = ['senior', 'lead', 'principal', 'head', 'director', 'manager', 'chief'];
  const juniorKeywords = ['junior', 'entry', 'assistant', 'intern', 'trainee'];
  const midKeywords = ['specialist', 'analyst', 'developer', 'engineer', 'consultant'];
  
  const hasSeniorKeyword = seniorKeywords.some(kw => jobText.includes(kw));
  const hasJuniorKeyword = juniorKeywords.some(kw => jobText.includes(kw));
  const hasMidKeyword = midKeywords.some(kw => jobText.includes(kw));
  
  // Level matching logic
  // Level 1-2: Junior positions
  // Level 3-4: Mid-level positions  
  // Level 5+: Senior positions
  
  if (userLevel <= 2) {
    // Junior user: matches junior or mid positions
    if (hasJuniorKeyword) return 1.0;
    if (hasMidKeyword) return 0.8;
    if (hasSeniorKeyword) return 0.3; // Possible but challenging
  } else if (userLevel <= 4) {
    // Mid-level user: matches mid or senior positions (career growth)
    if (hasMidKeyword) return 1.0;
    if (hasSeniorKeyword) return 0.9; // Good match for growth
    if (hasJuniorKeyword) return 0.4; // Overqualified
  } else {
    // Senior user: matches senior positions
    if (hasSeniorKeyword) return 1.0;
    if (hasMidKeyword) return 0.6; // Might be lateral move
    if (hasJuniorKeyword) return 0.2; // Overqualified
  }
  
  // Default: moderate match if no clear indicators
  return 0.6;
}

/**
 * Get default matching weights
 */
function getDefaultWeights() {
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
  const defaults = getDefaultWeights();
  const normalized = {
    skills: weights.skills ?? defaults.skills,
    department: weights.department ?? defaults.department,
    textSimilarity: weights.textSimilarity ?? defaults.textSimilarity,
    location: weights.location ?? defaults.location,
    level: weights.level ?? defaults.level,
  };

  // Normalize to sum to 1.0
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
  skillId: number,
  skillWeights?: Array<{ skill_id: number; weight: number }>
): number {
  if (!skillWeights || skillWeights.length === 0) return 1.0;
  const skillWeight = skillWeights.find((sw) => sw.skill_id === skillId);
  return skillWeight ? skillWeight.weight : 0.5; // Default lower weight if not specified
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
 * Calculate matching score for a job posting based on user profile
 * Simplified: Only skills, job positions, important keywords, and exclusion keywords
 */
function calculateMatchingScore(
  jobPosting: JobPosting,
  user: User,
  userSkills: Skill[],
  userCVText: string,
  userJobPositions?: CV_Position[],
  customWeights?: {
    skillWeights?: Array<{ skill_id: number; weight: number }>;
    jobPositionWeights?: Array<{ cv_position_id: number; weight: number }>;
    importantKeywords?: string[];
    exclusionKeywords?: string[];
  }
): MatchingScore {
  let score = 0;
  const reasons: string[] = [];
  const maxScore = 100;
  
  const jobText = `${jobPosting.title || ''} ${jobPosting.description || ''} ${jobPosting.requirements || ''}`.toLowerCase();
  
  // Check exclusion keywords first - if found, return low score
  if (customWeights?.exclusionKeywords && customWeights.exclusionKeywords.length > 0) {
    const hasExclusion = customWeights.exclusionKeywords.some(keyword => 
      jobText.includes(keyword.toLowerCase())
    );
    if (hasExclusion) {
      return {
        jobPosting,
        score: 0,
        reasons: ['Enthält Ausschlusskriterien'],
      };
    }
  }
  
  // 1. Skills matching with individual weights (max 50 points)
  if (userSkills.length > 0 && customWeights?.skillWeights && customWeights.skillWeights.length > 0) {
    let totalSkillScore = 0;
    let matchedSkills = 0;
    let totalWeight = 0;
    
    userSkills.forEach((skill) => {
      const skillWeight = getSkillWeight(skill.skill_id, customWeights?.skillWeights);
      if (skillWeight === 0) return; // Skip skills with weight 0
      
      totalWeight += skillWeight;
      
      const skillTitle = skill.title.toLowerCase();
      let skillMatch = 0;
      
      if (jobText.includes(skillTitle)) {
        skillMatch = 1.0;
        matchedSkills++;
      } else {
        // Check for partial matches
        const skillWords = skillTitle.split(/\s+/);
        if (skillWords.some((word) => word.length > 3 && jobText.includes(word))) {
          skillMatch = 0.5;
          matchedSkills += 0.5;
        }
      }
      
      totalSkillScore += skillMatch * skillWeight;
    });
    
    if (totalWeight > 0) {
      const skillScore = (totalSkillScore / totalWeight) * 50; // Max 50 points
      score += skillScore;
      
      if (matchedSkills > 0) {
        reasons.push(`${Math.round(matchedSkills)} Skill(s) passen zur Stelle`);
      }
    }
  }
  
  // 2. Job position matching with individual weights (max 50 points)
  // Only matches if positions are explicitly weighted - no automatic text similarity search
  if (userJobPositions && userJobPositions.length > 0 && customWeights?.jobPositionWeights && customWeights.jobPositionWeights.length > 0) {
    let totalPositionScore = 0;
    let totalPositionWeight = 0;
    let matchedPositions = 0;
    
    userJobPositions.forEach((position: CV_Position) => {
      const positionWeight = customWeights.jobPositionWeights.find(
        (jpw) => jpw.cv_position_id === position.cv_position_id
      )?.weight || 0;
      
      if (positionWeight === 0) return; // Skip positions with weight 0
      
      totalPositionWeight += positionWeight;
      
      // Simple keyword matching: check if job posting contains keywords from position
      const positionText = `${position.title || ''} ${position.description || ''} ${position.tasks || ''} ${position.achievements || ''}`.toLowerCase();
      const positionKeywords = positionText.split(/\s+/).filter(word => word.length > 3);
      
      // Count how many position keywords appear in job posting
      let matchingKeywords = 0;
      positionKeywords.forEach(keyword => {
        if (jobText.includes(keyword)) {
          matchingKeywords++;
        }
      });
      
      // Score based on keyword overlap (simple ratio)
      const keywordMatchRatio = positionKeywords.length > 0 ? matchingKeywords / positionKeywords.length : 0;
      const positionScore = keywordMatchRatio * positionWeight;
      totalPositionScore += positionScore;
      
      if (keywordMatchRatio > 0.1) {
        matchedPositions++;
      }
    });
    
    if (totalPositionWeight > 0) {
      const positionScore = (totalPositionScore / totalPositionWeight) * 50; // Max 50 points
      score += positionScore;
      
      if (matchedPositions > 0) {
        reasons.push(`${matchedPositions} Jobstation(en) passen zur Stelle`);
      }
    }
  }
  
  // 3. Important keywords boost (max 20 points)
  if (customWeights?.importantKeywords && customWeights.importantKeywords.length > 0) {
    let matchedKeywords = 0;
    customWeights.importantKeywords.forEach(keyword => {
      if (jobText.includes(keyword.toLowerCase())) {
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
    jobPosting,
    score: normalizedScore,
    reasons: reasons.length > 0 ? reasons : ['Grundlegende Übereinstimmung'],
  };
}

/**
 * Get cache key for user's matched job postings
 */
function getCacheKey(userId: number): string {
  return `matched_jobs:user:${userId}`;
}

/**
 * Invalidate cache for user's matched job postings
 * Call this when user profile, skills, or CV changes
 */
export async function invalidateMatchedJobsCache(userId: number): Promise<void> {
  try {
    const cacheKey = getCacheKey(userId);
    await redisClient.del(cacheKey);
  } catch (error) {
    console.error('Error invalidating matched jobs cache:', error);
    // Don't throw - cache invalidation failure shouldn't break the app
  }
}

/**
 * Invalidate all matched jobs caches
 * Call this when job postings are added/updated/deleted
 */
export async function invalidateAllMatchedJobsCache(): Promise<void> {
  try {
    const keys = await redisClient.keys('matched_jobs:user:*');
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (error) {
    console.error('Error invalidating all matched jobs cache:', error);
    // Don't throw - cache invalidation failure shouldn't break the app
  }
}

/**
 * Get available options for matching weights (skills, departments, locations, levels)
 * @route GET /api/v1/job-postings/matching-options
 * @access Private (Employee only)
 */
export const getMatchingOptions = asyncHandler(async (req, res, next) => {
  const { user } = req;
  
  // Only employees can use matching
  const currentRole = (req.session as any).currentRole;
  if (currentRole !== 'employee') {
    return res.status(403).json({
      success: false,
      message: 'Matching options are only available for employees',
    });
  }
  
  // Load user with profile, skills, and CV positions (job stations)
  const userWithProfile = await User.findByPk(user.user_id, {
    attributes: ['user_id', 'level', 'area'],
    include: [
      {
        model: Profile,
        attributes: ['profile_id'],
        include: [
          {
            model: Skill,
            through: { attributes: [] },
            attributes: ['skill_id', 'title'],
          },
          {
            model: CV,
            attributes: ['cv_id'],
            required: false,
            include: [
              {
                model: CV_Position,
                attributes: ['cv_position_id', 'title', 'company', 'description', 'date_start', 'date_end'],
                required: false,
              },
            ],
          },
        ],
      },
    ],
  });
  
  // Get all unique departments from job postings
  const departments = await JobPosting.findAll({
    attributes: ['department'],
    where: {
      department: { [Op.ne]: null },
      status: 'online',
    },
    group: ['department'],
    raw: true,
  });
  
  // Get all unique locations from job postings
  const locations = await JobPosting.findAll({
    attributes: ['location', 'city'],
    where: {
      status: 'online',
      [Op.or]: [
        { location: { [Op.ne]: null } },
        { city: { [Op.ne]: null } },
      ],
    },
    raw: true,
  });
  
  // Extract unique locations
  const uniqueLocations = new Set<string>();
  locations.forEach((loc: any) => {
    if (loc.location) uniqueLocations.add(loc.location);
    if (loc.city) uniqueLocations.add(loc.city);
  });
  
  // Get user skills
  const userSkills = userWithProfile?.profile?.skills || [];
  
  // Get user job positions (CV positions)
  const userJobPositions = userWithProfile?.profile?.cv?.cv_positions || [];
  
  res.status(200).json({
    success: true,
    data: {
      skills: userSkills.map(s => ({ skill_id: s.skill_id, title: s.title })),
      departments: departments
        .map((d: any) => d.department)
        .filter((d): d is string => d !== null && d !== undefined)
        .sort(),
      locations: Array.from(uniqueLocations).sort(),
      levels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // Common levels
      jobPositions: userJobPositions
        .map((pos: CV_Position) => ({
          cv_position_id: pos.cv_position_id,
          position_title: pos.title || `${pos.company} - ${pos.description || ''}`.trim(),
          company: pos.company,
          description: pos.description,
          date_start: pos.date_start,
          date_end: pos.date_end,
        }))
        .sort((a, b) => {
          // Sortiere nach date_start (neueste zuerst)
          const dateA = a.date_start ? new Date(a.date_start).getTime() : 0;
          const dateB = b.date_start ? new Date(b.date_start).getTime() : 0;
          return dateB - dateA;
        }),
    },
  });
});

/**
 * Get matching weights for current user
 * @route GET /api/v1/job-postings/matching-weights
 * @access Private (Employee only)
 */
export const getMatchingWeights = asyncHandler(async (req, res, next) => {
  const { user } = req;
  
  // Only employees can use matching
  const currentRole = (req.session as any).currentRole;
  if (currentRole !== 'employee') {
    return res.status(403).json({
      success: false,
      message: 'Matching weights are only available for employees',
    });
  }
  
  const preferences = await Preferences.findOne({
    where: { user_id: user.user_id },
    attributes: ['matching_weights'],
  });
  
  const defaultWeights = getDefaultWeights();
  const weights = preferences?.matching_weights || {};
  
  // Return with defaults
  res.status(200).json({
    success: true,
    data: {
      skillWeights: weights.skillWeights || [],
      jobPositionWeights: weights.jobPositionWeights || [],
      importantKeywords: weights.importantKeywords || [],
      exclusionKeywords: weights.exclusionKeywords || [],
    },
  });
});

/**
 * Update matching weights for current user
 * @route PUT /api/v1/job-postings/matching-weights
 * @access Private (Employee only)
 */
export const updateMatchingWeights = asyncHandler(async (req, res, next) => {
  const { user } = req;
  const {
    skillWeights,
    jobPositionWeights,
    importantKeywords,
    exclusionKeywords,
  } = req.body;
  
  // Only employees can use matching
  const currentRole = (req.session as any).currentRole;
  if (currentRole !== 'employee') {
    return res.status(403).json({
      success: false,
      message: 'Matching weights are only available for employees',
    });
  }
  
  // Validate individual weights arrays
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
    if (jobPositionWeights) validateWeightArray(jobPositionWeights, 'Job Position');
  } catch (error: any) {
    return next(new ErrorResponse(error.message, 400));
  }
  
  // Update preferences
  const preferences = await Preferences.findOne({
    where: { user_id: user.user_id },
  });
  
  if (!preferences) {
    return next(new ErrorResponse('Preferences not found', 404));
  }
  
  const currentWeights = preferences.matching_weights || {};
  const updatedWeights: any = {
    ...currentWeights,
  };
  
  if (skillWeights !== undefined) {
    updatedWeights.skillWeights = skillWeights;
  }
  if (jobPositionWeights !== undefined) {
    updatedWeights.jobPositionWeights = jobPositionWeights;
  }
  if (importantKeywords !== undefined) {
    updatedWeights.importantKeywords = importantKeywords;
  }
  if (exclusionKeywords !== undefined) {
    updatedWeights.exclusionKeywords = exclusionKeywords;
  }
  
  await preferences.update({
    matching_weights: updatedWeights,
  });
  
  // Invalidate cache
  await invalidateMatchedJobsCache(user.user_id);
  
  res.status(200).json({
    success: true,
    data: {
      skillWeights: updatedWeights.skillWeights || [],
      jobPositionWeights: updatedWeights.jobPositionWeights || [],
      importantKeywords: updatedWeights.importantKeywords || [],
      exclusionKeywords: updatedWeights.exclusionKeywords || [],
    },
  });
});

/**
 * Get matched job postings for the current user
 * @route GET /api/v1/job-postings/matched
 * @access Private (Employee only)
 */
export const getMatchedJobPostings = asyncHandler(async (req, res, next) => {
  const { user } = req;
  
  // Only employees can use matching
  const currentRole = (req.session as any).currentRole;
  if (currentRole !== 'employee') {
    return res.status(403).json({
      success: false,
      message: 'Matching is only available for employees',
    });
  }
  
  // Try to get from cache first
  const cacheKey = getCacheKey(user.user_id);
  const CACHE_TTL = 3600; // 1 hour cache
  
  try {
    const cachedResult = await redisClient.get(cacheKey);
    if (cachedResult) {
      return res.status(200).json(JSON.parse(cachedResult));
    }
  } catch (error) {
    console.error('Error reading from cache:', error);
    // Continue with normal flow if cache read fails
  }
  
  // Load user with profile, skills, CV, and preferences
  const userWithProfile = await User.findByPk(user.user_id, {
    attributes: ['user_id', 'email', 'first_name', 'last_name', 'level', 'area', 'structure_code'],
    include: [
      {
        model: Preferences,
        attributes: ['matching_weights'],
      },
      {
        model: Profile,
        attributes: ['profile_id'],
        include: [
          {
            model: Skill,
            through: { attributes: [] },
            attributes: ['skill_id', 'title'],
          },
          {
            model: CV,
            attributes: ['cv_id'],
            include: [
              {
                model: CV_Position,
                attributes: ['title', 'description', 'company', 'tasks', 'achievements'],
                required: false,
                include: [
                  {
                    model: CV_Project,
                    attributes: ['title', 'description', 'tasks', 'achievements'],
                    required: false,
                  },
                ],
              },
              {
                model: CV_Education,
                attributes: ['title', 'description', 'institution', 'degree'],
                required: false,
              },
            ],
          },
        ],
      },
    ],
  });
  
  if (!userWithProfile || !userWithProfile.profile) {
    return res.status(404).json({
      success: false,
      message: 'User profile not found',
    });
  }
  
  // Build CV text from all CV entries
  const cvTextParts: string[] = [];
  
  if (userWithProfile.profile.cv) {
    const { cv } = userWithProfile.profile;
    
    if (cv.cv_positions) {
      cv.cv_positions.forEach((pos: CV_Position) => {
        if (pos.title) cvTextParts.push(pos.title);
        if (pos.description) cvTextParts.push(pos.description);
        if (pos.company) cvTextParts.push(pos.company);
        if (pos.tasks) cvTextParts.push(pos.tasks);
        if (pos.achievements) cvTextParts.push(pos.achievements);
        
        // Add projects from positions
        if (pos.cv_projects) {
          pos.cv_projects.forEach((proj: CV_Project) => {
            if (proj.title) cvTextParts.push(proj.title);
            if (proj.description) cvTextParts.push(proj.description);
            if (proj.tasks) cvTextParts.push(proj.tasks);
            if (proj.achievements) cvTextParts.push(proj.achievements);
          });
        }
      });
    }
    
    if (cv.cv_education) {
      cv.cv_education.forEach((edu: CV_Education) => {
        if (edu.title) cvTextParts.push(edu.title);
        if (edu.description) cvTextParts.push(edu.description);
        if (edu.institution) cvTextParts.push(edu.institution);
        if (edu.degree) cvTextParts.push(edu.degree);
      });
    }
  }
  
  const userCVText = cvTextParts.join(' ');
  const userSkills = userWithProfile.profile.skills || [];
  
  // Get all online job postings
  const jobPostings = await JobPosting.findAll({
    where: {
      status: 'online',
    },
    include: [
      {
        model: Position,
        attributes: ['position_id', 'position_title'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
      {
        model: User,
        as: 'hr_manager',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        required: false,
      },
      {
        model: Company,
        attributes: ['company_id', 'name'],
        required: false,
      },
    ],
    order: [
      ['published_at', 'DESC'],
      ['created_at', 'DESC'],
    ],
  });
  
  // Get custom weights from preferences
  const customWeights = userWithProfile.preferences?.matching_weights;
  
  // Get user job positions
  const userJobPositions = userWithProfile.profile.cv?.cv_positions || [];
  
  // Calculate matching scores with custom weights (including individual weights)
  const matchedJobPostings: MatchingScore[] = jobPostings.map((jobPosting) =>
    calculateMatchingScore(
      jobPosting,
      userWithProfile,
      userSkills,
      userCVText,
      userJobPositions,
      customWeights
    )
  );
  
  // Sort by score (highest first) and filter out very low matches (< 10%)
  const filteredAndSorted = matchedJobPostings
    .filter(match => match.score >= 10)
    .sort((a, b) => b.score - a.score);
  
  const response = {
    success: true,
    count: filteredAndSorted.length,
    data: filteredAndSorted.map(match => ({
      ...match.jobPosting.toJSON(),
      match_score: match.score,
      match_reasons: match.reasons,
    })),
  };
  
  // Cache the result
  try {
    await redisClient.setEx(cacheKey, CACHE_TTL, JSON.stringify(response));
  } catch (error) {
    console.error('Error writing to cache:', error);
    // Continue even if cache write fails
  }
  
  res.status(200).json(response);
});
