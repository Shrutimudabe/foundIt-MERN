import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createClaim, myClaims, updateClaim } from '../controllers/claimController.js';
const router = Router();
router.use(protect); router.get('/mine', myClaims); router.post('/:itemId', createClaim); router.patch('/:id', updateClaim);
export default router;
