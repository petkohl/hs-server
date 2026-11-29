import express from 'express';

import {
  approveHRProcess,
  createEmployeeFile,
  createHRProcess,
  createTravelExpense,
  deleteEmployeeFile,
  deleteHRProcess,
  deleteTravelExpense,
  exportHRProcessesForPayroll,
  getAllHRProcesses,
  getEmployeeFile,
  getEmployeeFiles,
  getHRProcess,
  getHRProcesses,
  getTravelExpense,
  getTravelExpenses,
  rejectHRProcess,
  submitHRProcess,
  updateEmployeeFile,
  updateHRProcess,
  updateTravelExpense,
  uploadEmployeeFile,
} from '../controllers/hr_admin';

const router = express.Router({ mergeParams: true });

import { protect, requireHr } from '../middleware/role';

// ====================================
// EMPLOYEE FILES ROUTES
// ====================================

// Get employee files (own or for specific user)
router.route('/employee-files').get(protect, getEmployeeFiles);
router.route('/employee-files/:user_id').get(protect, getEmployeeFiles);

// Get single employee file
router.route('/employee-files/file/:file_id').get(protect, getEmployeeFile);

// Upload employee file (with file upload)
router.route('/employee-files/upload').post(protect, uploadEmployeeFile);

// Create employee file (metadata only)
router.route('/employee-files').post(protect, createEmployeeFile);

// Update employee file (HR only)
router
  .route('/employee-files/:file_id')
  .put(protect, requireHr, updateEmployeeFile);

// Delete employee file (HR only)
router
  .route('/employee-files/:file_id')
  .delete(protect, requireHr, deleteEmployeeFile);

// ====================================
// HR PROCESSES ROUTES
// ====================================

// Get all HR processes (HR only)
router
  .route('/hr-processes/all')
  .get(protect, requireHr, getAllHRProcesses);

// Get HR processes (own or for specific user)
router.route('/hr-processes').get(protect, getHRProcesses);
router.route('/hr-processes/:user_id').get(protect, getHRProcesses);

// Get single HR process
router.route('/hr-processes/process/:process_id').get(protect, getHRProcess);

// Create HR process (Employee can create for themselves, HR can create for anyone)
router.route('/hr-processes').post(protect, createHRProcess);

// Update HR process (HR only)
router
  .route('/hr-processes/:process_id')
  .put(protect, requireHr, updateHRProcess);

// Submit HR process (HR only)
router
  .route('/hr-processes/:process_id/submit')
  .post(protect, requireHr, submitHRProcess);

// Approve HR process (HR only)
router
  .route('/hr-processes/:process_id/approve')
  .post(protect, requireHr, approveHRProcess);

// Reject HR process (HR only)
router
  .route('/hr-processes/:process_id/reject')
  .post(protect, requireHr, rejectHRProcess);

// Delete HR process (HR only, only drafts)
router
  .route('/hr-processes/:process_id')
  .delete(protect, requireHr, deleteHRProcess);

// Export HR processes for payroll (HR only)
router
  .route('/hr-processes/payroll/export')
  .get(protect, requireHr, exportHRProcessesForPayroll);

// ====================================
// TRAVEL EXPENSES ROUTES
// ====================================

// Get travel expenses (own or for specific user)
router.route('/travel-expenses').get(protect, getTravelExpenses);
router.route('/travel-expenses/:user_id').get(protect, getTravelExpenses);

// Get single travel expense
router
  .route('/travel-expenses/expense/:travel_expense_id')
  .get(protect, getTravelExpense);

// Create travel expense (Employee can create for themselves, HR can create for anyone)
router.route('/travel-expenses').post(protect, createTravelExpense);

// Update travel expense (HR only)
router
  .route('/travel-expenses/:travel_expense_id')
  .put(protect, requireHr, updateTravelExpense);

// Delete travel expense (HR only)
router
  .route('/travel-expenses/:travel_expense_id')
  .delete(protect, requireHr, deleteTravelExpense);

export default router;
