import { redisStore } from 'config/redis';
import { getAvatar } from 'controllers/avatar';
import { getProfilePdf } from 'controllers/profile';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import errorHandler from 'middleware/error';
import passport from 'passport';
import auth from 'routes/auth';
import company from 'routes/company';
import companyObjectives from 'routes/company_objectives';
import contractData from 'routes/contract_data';
import employmentData from 'routes/employment_data';
import goalAgreement from 'routes/goal_agreement';
import hrAdmin from 'routes/hr_admin';
import learning from 'routes/learning';
import notification from 'routes/notification';
import okr from 'routes/okr';
import onlineTraining from 'routes/online_training';
import peoplePrinciple from 'routes/people_principle';
import performanceImprovementPlan from 'routes/performance_improvement_plan';
import personalData from 'routes/personal_data';
import potential from 'routes/potential';
import profile from 'routes/profile';
import profiles from 'routes/profiles';
import recruiting from 'routes/recruiting';
import savedFilter from 'routes/saved_filter';
import successionPlanning from 'routes/successionPlanning';
import timeAttendance from 'routes/time_attendance';
import user from 'routes/user';
import userSearch from 'routes/userSearch';
import 'middleware/passport';

const app = express();

// CORS configuration
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  })
);

app.use(express.json());

// setup the session middleware
app.use(
  session({
    name: 'sid',
    secret: process.env.PASSPORT_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: redisStore,
    cookie: {
      secure: false, // should be true in PROD but requires HTTPS
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * parseInt(process.env.COOKIE_MAX_AGE) * 1000, // set minutes in COOKIE_MAX_AGE
      // maxAge: 5 * 1000, // DEV: 5 seconds session duration
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// specify controllers to handle various routes
app.use('/api/v1/user', user);
app.use('/api/v1/auth', auth);
// app.use('/api/v1/companies', companies);
app.use('/api/v1/company-objectives', companyObjectives);
app.use('/api/v1/contract-data', contractData);
app.use('/api/v1/employment-data', employmentData);
app.use('/api/v1/goal-agreements', goalAgreement);
app.use('/api/v1/hr-admin', hrAdmin);
app.use('/api/v1/learning', learning);
app.use('/api/v1/online-training', onlineTraining);
app.use('/api/v1/notifications', notification);
app.use('/api/v1/people-principles', peoplePrinciple);
app.use('/api/v1/performance-improvement-plans', performanceImprovementPlan);
app.use('/api/v1/personal-data', personalData);
app.use('/api/v1/potentials', potential);
app.use('/api/v1/okr', okr);
app.use('/api/v1/profile', profile);
app.use('/api/v1/profiles', profiles);
app.use('/api/v1/recruiting', recruiting);
app.use('/api/v1/company', company);
app.use('/api/v1/saved-filters', savedFilter);
app.use('/api/v1/succession-planning', successionPlanning);
app.use('/api/v1/time-attendance', timeAttendance);
app.use('/api/v1/user', userSearch);
app.use('/static/avatar/:filename', getAvatar);
app.use('/static/profile_pdf/:filename', getProfilePdf);
app.use(errorHandler);

export default app;
