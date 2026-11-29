import express from 'express';

import {
  createPIP,
  deletePIP,
  getPIP,
  getUserPIPs,
  updatePIP,
  signPIP,
  completePIP,
} from '../controllers/performance_improvement_plan/index';

const router = express.Router();

// Middleware to check if user is logged in as employee
const requireEmployeeRole = (req: any, res: any, next: any) => {
  const user = req.user;
  
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // Check if user is logged in as employee (not HR)
  // The role is stored in the session, not in the user object
  const currentRole = (req.session as any)?.currentRole;
  
  if (currentRole !== 'employee') {
    return res.status(403).json({ error: 'PIP access restricted to employees only' });
  }
  
  next();
};

// PIP routes - all require employee role
router.get('/user/:user_id', requireEmployeeRole, getUserPIPs);
router.get('/:pip_id', requireEmployeeRole, getPIP);
router.post('/', requireEmployeeRole, createPIP);
router.put('/:pip_id', requireEmployeeRole, updatePIP);
router.post('/:pip_id/sign', requireEmployeeRole, signPIP);
router.post('/:pip_id/complete', requireEmployeeRole, completePIP);
router.delete('/:pip_id', requireEmployeeRole, deletePIP);

export default router; 