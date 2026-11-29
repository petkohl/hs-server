import { User } from '../database/models/user';

export interface RolePermissions {
  activeModules: string[];
  activePermissions: any[];
}

// TODO: fix bad design: ignores what comes from db and overwrites modules
export const determineRolePermissions = (
  user: User,
  role: 'employee' | 'hr' | 'template-admin'
): RolePermissions => {
  let activePermissions = [];
  let activeModules = [];

  if (role === 'employee') {
    // Employee permissions und modules
    activePermissions =
      user.permissions?.filter((p) => p.name === 'profile:read') || [];
    activeModules = [
      'dashboard',
      'hr-admin',
      'profile',
      'potential',
      'goal-agreement',
      'people-principles',
      'performance-improvement-plan',
      'recruiting',
      'learning',
    ];
  } else if (role === 'hr') {
    // HR permissions und modules
    activePermissions =
      user.permissions?.filter(
        (p) =>
          p.name === 'profile:read' ||
          p.name === 'profile:write' ||
          p.name === 'goal-agreement:read' ||
          p.name === 'goal-agreement:create' ||
          p.name === 'goal-agreement:write' ||
          p.name === 'admin:all'
      ) || [];
    activeModules = [
      'dashboard',
      'hr-admin',
      'profiles',
      'potential',
      'goal-agreement-configurator',
      'myOPC',
      'reporting',
      'recruiting',
      'learning',
    ];
  } else if (role === 'template-admin') {
    // Template-Admin permissions und modules
    activePermissions =
      user.permissions?.filter(
        (p) =>
          p.name === 'template-admin:all' ||
          p.name === 'template-admin:goal-agreement' ||
          p.name === 'goal-agreement:create' ||
          p.name === 'goal-agreement:write' ||
          p.name === 'goal-agreement:read' ||
          p.name === 'admin:all'
      ) || [];
    activeModules = [
      'dashboard',
      'template-admin',
      'people-development', // Modul für Template-Admin
    ];
  }

  return { activePermissions, activeModules };
};

export const validateRolePermissions = (
  user: User,
  role: 'employee' | 'hr' | 'template-admin'
): boolean => {
  if (role === 'hr') {
    const hasHrPerms = user.permissions?.some(
      (p) =>
        p.name === 'profile:write' ||
        p.name === 'goal-agreement:read' ||
        p.name === 'goal-agreement:create' ||
        p.name === 'goal-agreement:write' ||
        p.name === 'admin:all'
    );
    return !!hasHrPerms;
  }

  if (role === 'template-admin') {
    const hasTemplateAdminPerms = user.permissions?.some(
      (p) =>
        p.name === 'template-admin:all' ||
        p.name === 'template-admin:goal-agreement' ||
        p.name === 'goal-agreement:create' ||
        p.name === 'goal-agreement:write' ||
        p.name === 'goal-agreement:read' ||
        p.name === 'admin:all'
    );
    return !!hasTemplateAdminPerms;
  }

  return true; // Employee kann immer Employee sein
};
