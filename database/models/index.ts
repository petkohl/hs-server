import { Sequelize } from 'sequelize-typescript';

import availableConfigs from '../../config/database.ts';
import { Avatar } from './avatar.ts';
import { City } from './city.ts';
import { Company } from './company.ts';
import { CompanyObjective } from './company_objective.ts';
import { File } from './file.ts';
import { Agoal } from './goal_agreement/agoal';
import { CompassRatingScale } from './goal_agreement/compass_rating_scale';
import { GoalAgreementInstance } from './goal_agreement/goal_agreement_instance';
import { GoalAgreementTemplate } from './goal_agreement/goal_agreement_template';
import { LeadRatingScale } from './goal_agreement/lead_rating_scale';
import { NaviRatingScale } from './goal_agreement/navi_rating_scale';
import { OKRInvitation } from './goal_agreement/okr_invitation';
import { OKRKeyResult } from './goal_agreement/okr_key_result';
import { OKRObjective } from './goal_agreement/okr_objective';
import { OKRRatingScale } from './goal_agreement/okr_rating_scale';
import { UserInstance } from './goal_agreement/user_instance';
import { Child, EmergencyContact, PersonalData } from './hr_admin';
import { EmploymentData } from './hr_admin';
import { ContractData, ContractDocument, SalaryHistoryEntry } from './hr_admin';
import { EmployeeFile, HRProcess, TravelExpense } from './hr_admin';
import {
  Course,
  CourseBookmark,
  CourseManager,
  CourseSkill,
  CourseTranslation,
  LearningSkill,
  Registration,
  Session,
  Trainer,
} from './learning';
import { Notification } from './notification';
import {
  TrainingCertificate,
  TrainingChapter,
  TrainingContent,
  TrainingContentProgress,
  TrainingModule,
  TrainingProgress,
} from './online_training';
import {
  PeoplePrinciple,
  PeoplePrincipleInvitation,
  PeoplePrincipleRating,
} from './people_principle';
import { PerformanceImprovementPlan } from './performance_improvement_plan';
import { Permission } from './permission';
import { Position } from './position';
import { Potential } from './potential';
import { Preferences } from './preferences.ts';
import { CV } from './profile/cv/cv.ts';
import { CV_Certificate } from './profile/cv/cv_certificate.ts';
import { CV_Education } from './profile/cv/cv_education.ts';
import { CV_Life } from './profile/cv/cv_life.ts';
import { CV_Position } from './profile/cv/cv_position.ts';
import { CV_Project } from './profile/cv/cv_project.ts';
import { Goal } from './profile/goal.ts';
import { Interest } from './profile/interest.ts';
import { Keyword } from './profile/keyword.ts';
import { Language } from './profile/language.ts';
import { Link } from './profile/link.ts';
import { Profile } from './profile/profile.ts';
import { Profile_Interest } from './profile/profile_interest.ts';
import { Profile_Keyword } from './profile/profile_keyword.ts';
import { Profile_Language } from './profile/profile_language.ts';
import { Profile_Link } from './profile/profile_link.ts';
import { ProfileShare } from './profile/profile_share';
import { Profile_Skill } from './profile/profile_skill.ts';
import { Skill } from './profile/skill.ts';
import {
  JobApplication,
  JobApplicationLike,
  JobApplicationMatch,
  JobApplicationMessage,
  JobBookmark,
  JobInterview,
  JobPosting,
  JobPostingViewedCandidates,
} from './recruiting';
import { SavedFilter } from './saved_filter';
import { SuccessionPlan } from './succession_plan';
import {
  AbsenceRequest,
  AbsenceRequestDate,
  AbsenceType,
  TimeAttendanceSettings,
  TimeEntry,
} from './time_attendance';
import { User } from './user.ts';
import { UserPermission } from './user_permission';
import { UsersPosition } from './users_position';

const env = process.env.NODE_ENV || 'development';
const config = availableConfigs[env];

interface DbInterface {
  [key: string]: any;
  sequelize?: Sequelize;
  Sequelize?: typeof Sequelize;
}

const db: DbInterface = {};

const sequelize = new Sequelize({
  ...config,
  models: [
    Preferences,
    City,

    File,

    Link,
    Skill,
    Profile_Link,
    Profile_Skill,
    Profile_Language,
    Profile_Interest,
    Profile_Keyword,
    Profile,
    Language,
    Keyword,
    Interest,
    Goal,
    CV_Project,
    CV_Education,
    CV_Position,
    CV_Life,
    CV_Certificate,
    CV,
    Avatar,
    User,
    Company,
    CompanyObjective,
    Permission,
    Position,
    UserPermission,
    UsersPosition,
    JobPosting,
    JobApplication,
    JobApplicationLike,
    JobApplicationMatch,
    JobApplicationMessage,
    JobBookmark,
    JobInterview,
    JobPostingViewedCandidates,
    ProfileShare,
    GoalAgreementTemplate,
    GoalAgreementInstance,
    Agoal,
    UserInstance,
    CompassRatingScale,
    LeadRatingScale,
    NaviRatingScale,
    OKRRatingScale,
    OKRObjective,
    OKRKeyResult,
    OKRInvitation,
    PerformanceImprovementPlan,
    Notification,
    PeoplePrinciple,
    PeoplePrincipleRating,
    PeoplePrincipleInvitation,
    Potential,
    SavedFilter,
    SuccessionPlan,
    PersonalData,
    EmergencyContact,
    Child,
    EmploymentData,
    ContractData,
    SalaryHistoryEntry,
    ContractDocument,
    EmployeeFile,
    HRProcess,
    TravelExpense,
    Trainer,
    LearningSkill,
    Course,
    Session,
    Registration,
    CourseSkill,
    CourseBookmark,
    CourseManager,
    CourseTranslation,
    TrainingModule,
    TrainingChapter,
    TrainingContent,
    TrainingProgress,
    TrainingContentProgress,
    TrainingCertificate,
    TimeAttendanceSettings,
    AbsenceType,
    TimeEntry,
    AbsenceRequest,
    AbsenceRequestDate,
  ],
  // models: [import.meta.dirname + '/**/*.ts'],
  // modelMatch: (filename, member) => {
  //   if (filename.endsWith('index.ts')) {
  //     return false;
  //   }
  //   return member === filename.replace('.ts', '');
  // },
});

// console.log(sequelize.models);

db.sequelize = sequelize;
db.Sequelize = Sequelize;
export {
  AbsenceRequest,
  AbsenceRequestDate,
  AbsenceType,
  Agoal,
  Child,
  CompanyObjective,
  CompassRatingScale,
  ContractData,
  ContractDocument,
  Course,
  CourseBookmark,
  CourseManager,
  CourseSkill,
  CourseTranslation,
  EmergencyContact,
  EmployeeFile,
  EmploymentData,
  GoalAgreementInstance,
  GoalAgreementTemplate,
  HRProcess,
  JobApplication,
  JobApplicationLike,
  JobApplicationMatch,
  JobApplicationMessage,
  JobBookmark,
  JobInterview,
  JobPosting,
  JobPostingViewedCandidates,
  LeadRatingScale,
  LearningSkill,
  NaviRatingScale,
  Notification,
  OKRInvitation,
  PeoplePrinciple,
  PeoplePrincipleInvitation,
  PeoplePrincipleRating,
  PerformanceImprovementPlan,
  Permission,
  PersonalData,
  Position,
  Potential,
  ProfileShare,
  Registration,
  SalaryHistoryEntry,
  SavedFilter,
  Sequelize,
  sequelize,
  Session,
  SuccessionPlan,
  TimeAttendanceSettings,
  TimeEntry,
  Trainer,
  TrainingCertificate,
  TrainingChapter,
  TrainingContent,
  TrainingContentProgress,
  TrainingModule,
  TrainingProgress,
  TravelExpense,
  User,
  UserInstance,
  UserPermission,
  UsersPosition,
};
export default db;
