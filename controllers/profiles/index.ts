import { Avatar } from 'database/models/avatar';
import { Company } from 'database/models/company';
import { Profile } from 'database/models/profile/profile.js';
import { Skill } from 'database/models/profile/skill';
import { User } from 'database/models/user.js';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';
import ErrorResponse from 'utils/errorResponse';

/**
 *Get all company profiles
 *@route GET /api/v1/profiles
 *@access HR
 */

export const getCompanyProfiles = asyncHandler(async (req, res, next) => {

  const { company_id } = req.user.company;

  try {

    // Determine which structure codes to load based on user's company
    let structureCodePrefixes: string[] = [];

    if (company_id === 1) {
      structureCodePrefixes = ['B', 'D', 'H', 'S'];
    } else if (company_id === 2) {
      structureCodePrefixes = ['A', 'B', 'C', 'D', 'H', 'K', 'S'];
    } else if (company_id === 3) {
      structureCodePrefixes = ['A'];
    } else {
      // Fallback: load all if company_id is unknown
      structureCodePrefixes = ['A', 'B', 'C', 'D', 'H', 'K', 'S'];
    }

    const profiles = await User.unscoped().findAll({
      // logging: console.log, // Enable SQL logging
      where: {
        // Filter by structure codes that belong to the user's company
        structure_code: {
          [Op.or]: structureCodePrefixes.map((prefix) => ({
            [Op.startsWith]: prefix,
          })),
        },
      },
      include: [
        {
          model: Avatar,
          attributes: ['filename', 'initials', 'user_color'],
        },
        {
          model: Company,
          attributes: ['company_id', 'name'],
        },
        {
          model: Profile.unscoped(),
          attributes: ['profile_id'],
          include: [
            {
              model: Skill,
              attributes: ['skill_id', 'title'],
              through: { attributes: [] },
            },
          ],
        },
      ],
      attributes: [
        'user_id',
        'first_name',
        'last_name',
        'email',
        'level',
        'area',
        'structure_code',
        'company_id',
      ],
    });

    if (!profiles) {
      return next(new ErrorResponse('Profiles could not be found', 404));
    }

    // Check if profiles is actually an array
    if (!Array.isArray(profiles)) {
      return next(new ErrorResponse('Invalid profiles data format', 500));
    }

    // Fix company_id based on structure codes since database has undefined values
    const profilesWithCompanyId = profiles.map((profile) => {
      // Set company_id based on structure code prefix
      const structureCode = profile.structure_code;
      let companyId = 1; // Default to Company 1

      if (structureCode) {
        const prefix = structureCode[0];

        // Based on actual data analysis:
        // Company 1: B, D, H, S (specific patterns)
        // Company 2: A, B, C, D, H, K, S (specific patterns)
        // Company 3: A (very specific patterns)

        if (['A'].includes(prefix)) {
          // A prefix: Company 2 or 3
          if (structureCode.startsWith('A20A')) {
            companyId = 3; // Company 3 (A20A patterns)
          } else {
            companyId = 2; // Company 2 (all other A patterns)
          }
        } else if (['C', 'K'].includes(prefix)) {
          companyId = 2; // Company 2
        } else if (['B', 'D', 'H', 'S'].includes(prefix)) {
          // These prefixes exist in both companies - use pattern matching
          if (
            structureCode.startsWith('B10') ||
            structureCode.startsWith('D10') ||
            structureCode.startsWith('H20')
          ) {
            // These patterns are typically Company 2
            companyId = 2;
          } else {
            // Other patterns (B00, D00, H00, S00) are typically Company 1
            companyId = 1;
          }
        }
      }

      return {
        ...profile.toJSON(),
        company_id: companyId,
      };
    });

    // Get pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;

    // Apply pagination
    const paginatedProfiles = profilesWithCompanyId.slice(
      offset,
      offset + limit
    );
    const totalCount = profilesWithCompanyId.length;
    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
      data: paginatedProfiles,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return next(new ErrorResponse('Database error occurred', 500));
  }
});

/**
 * Get all profiles (no filtering)
 * @route GET /api/v1/profiles/all
 * @access HR
 */
export const getAllProfiles = asyncHandler(async (req, res, next) => {

  try {

    const profiles = await User.unscoped().findAll({
      // logging: console.log, // Enable SQL logging
      where: {
        // No filtering - get all profiles
      },
      include: [
        {
          model: Avatar,
          attributes: ['filename', 'initials', 'user_color'],
        },
        {
          model: Company,
          attributes: ['company_id', 'name'],
        },
        {
          model: Profile.unscoped(),
          attributes: ['profile_id'],
          include: [
            {
              model: Skill,
              attributes: ['skill_id', 'title'],
              through: { attributes: [] },
            },
          ],
        },
      ],
      attributes: [
        'user_id',
        'first_name',
        'last_name',
        'email',
        'level',
        'area',
        'structure_code',
        'company_id',
        // 'plant_1',
        // 'plant_2',
      ],
    });

    if (!profiles) {
      return next(new ErrorResponse('Profiles could not be found', 404));
    }

    // Check if profiles is actually an array
    if (!Array.isArray(profiles)) {
      return next(new ErrorResponse('Invalid profiles data format', 500));
    }

    // Fix company_id based on structure codes since database has undefined values
    const profilesWithCompanyId = profiles.map((profile) => {
      // Set company_id based on structure code prefix
      const structureCode = profile.structure_code;
      let companyId = 1; // Default to Company 1

      if (structureCode) {
        const prefix = structureCode[0];

        // Based on actual data analysis:
        // Company 1: B, D, H, S (specific patterns)
        // Company 2: A, B, C, D, H, K, S (specific patterns)
        // Company 3: A (very specific patterns)

        if (['A'].includes(prefix)) {
          // A prefix: Company 2 or 3
          if (structureCode.startsWith('A20A')) {
            companyId = 3; // Company 3 (A20A patterns)
          } else {
            companyId = 2; // Company 2 (all other A patterns)
          }
        } else if (['C', 'K'].includes(prefix)) {
          companyId = 2; // Company 2
        } else if (['B', 'D', 'H', 'S'].includes(prefix)) {
          // These prefixes exist in both companies - use pattern matching
          if (
            structureCode.startsWith('B10') ||
            structureCode.startsWith('D10') ||
            structureCode.startsWith('H20')
          ) {
            // These patterns are typically Company 2
            companyId = 2;
          } else {
            // Other patterns (B00, D00, H00, S00) are typically Company 1
            companyId = 1;
          }
        }
      }

      return {
        ...profile.toJSON(),
        company_id: companyId,
      };
    });

    // Get pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;

    // Apply pagination
    const paginatedProfiles = profilesWithCompanyId.slice(
      offset,
      offset + limit
    );
    const totalCount = profilesWithCompanyId.length;
    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
      data: paginatedProfiles,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return next(new ErrorResponse('Database error occurred', 500));
  }
});

/**
 * Filter profiles based on user permissions
 * @route POST /api/v1/profiles/filter
 * @access HR
 */

// This is a mock object which shows how HR permissions are checked
// TODO: Create DB model for user permissions
const hrPermissions = {
  // empty array = full access
  company: [],
  level: [],
  structure_code: [],
};

type PermissionValue = number | string;
type PermissionArray<T extends PermissionValue> = T[];

const hasPermission = <T extends PermissionValue>(
  userValue: T,
  permissionArray: PermissionArray<T>,
  isHierarchical: boolean = false
): boolean => {
  if (permissionArray.length === 0) return true; // Empty array = full access

  if (isHierarchical) {
    // For hierarchical permissions (like structure_code)
    if (typeof userValue === 'string') {
      return permissionArray.some(
        (permission) =>
          typeof permission === 'string' && userValue.startsWith(permission)
      );
    }
    return permissionArray.includes(userValue);
  } else {
    // For exact match permissions (like company, level)
    return permissionArray.includes(userValue);
  }
};

const validatePermissions = <T extends PermissionValue>(
  values: T[],
  permissions: PermissionArray<T>,
  isHierarchical: boolean = false
): { isValid: boolean; unauthorized: T[] } => {
  const unauthorized = values.filter(
    (value) => !hasPermission(value, permissions, isHierarchical)
  );
  return {
    isValid: unauthorized.length === 0,
    unauthorized,
  };
};

export const filterProfiles = asyncHandler(async (req, res, next) => {
  const userQuery: {
    company?: number[];
    level?: number[];
    structure_code?: string[];
  } = req.body;

  const validationErrors: string[] = [];

  const permissionChecks = [
    {
      key: 'company' as const,
      values: userQuery.company,
      permissions: hrPermissions.company,
      errorPrefix: 'companies',
      isHierarchical: false,
    },
    {
      key: 'level' as const,
      values: userQuery.level,
      permissions: hrPermissions.level,
      errorPrefix: 'levels',
      isHierarchical: false,
    },
    {
      key: 'structure_code' as const,
      values: userQuery.structure_code,
      permissions: hrPermissions.structure_code,
      errorPrefix: 'structure codes',
      isHierarchical: true,
    },
  ];

  permissionChecks.forEach(
    ({ values, permissions, errorPrefix, isHierarchical }) => {
      if (values && values.length > 0) {
        const validation = validatePermissions(
          values,
          permissions,
          isHierarchical
        );
        if (!validation.isValid) {
          validationErrors.push(
            `No access to ${errorPrefix}: ${validation.unauthorized.join(', ')}`
          );
        }
      }
    }
  );

  if (validationErrors.length > 0) {
    return next(
      new ErrorResponse(`Access denied: ${validationErrors.join('; ')}`, 403)
    );
  }

  const whereClause: any = {};

  const buildStructureCodeClause = (codes: string[]) => ({
    [Op.or]: codes.map((code) => ({ [Op.startsWith]: code })),
  });

  const whereClauseConfig = [
    {
      key: 'company_id' as const,
      userValues: userQuery.company,
      hrPermissions: hrPermissions.company,
    },
    {
      key: 'level' as const,
      userValues: userQuery.level,
      hrPermissions: hrPermissions.level,
    },
    {
      key: 'structure_code' as const,
      userValues: userQuery.structure_code,
      hrPermissions: hrPermissions.structure_code,
      isStructureCode: true,
    },
  ];

  whereClauseConfig.forEach(
    ({ key, userValues, hrPermissions, isStructureCode }) => {
      const valuesToUse =
        userValues && userValues.length > 0 ? userValues : hrPermissions;

      if (valuesToUse && valuesToUse.length > 0) {
        if (isStructureCode) {
          whereClause[key] = buildStructureCodeClause(valuesToUse as string[]);
        } else {
          whereClause[key] = valuesToUse as number[];
        }
      }
    }
  );

  const profiles = await User.unscoped().findAll({
    where: whereClause,
    attributes: [
      'user_id',
      'first_name',
      'last_name',
      'email',
      'level',
      'area',
      'structure_code',
      'company_id',
    ],
  });

  if (!profiles) {
    return next(new ErrorResponse('Profiles could not be found', 404));
  }

  res.status(200).json({
    count: profiles.length,
    hrPermissions: hrPermissions,
    userQuery: userQuery,
    data: profiles,
  });
});
