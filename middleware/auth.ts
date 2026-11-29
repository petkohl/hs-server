/**
 * @deprecated Diese Datei wird schrittweise durch middleware/role.ts ersetzt
 * 
 * Für neue Routes: Verwende middleware/role.ts
 * 
 * Migration:
 * - protect → import { protect } from '../middleware/role'
 * - allowHr → import { requireHr } from '../middleware/role'
 * - allowEmployee → import { requireEmployee } from '../middleware/role'
 * - requireHrAdmin → import { requireHrAdmin } from '../middleware/role'
 */

// Re-export from consolidated role middleware
export {
  protect,
  requireHr as allowHr,
  requireEmployee as allowEmployee,
  requireHrAdmin,
} from './role';
