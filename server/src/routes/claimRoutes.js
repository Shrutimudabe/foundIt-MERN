import { Router } from 'express';
import { protect } from '../middleware/auth.js';

import {
    createClaim,
    myClaims,
    updateClaim,
    getClaimContacts
} from '../controllers/claimController.js';

const router = Router();

// All claim routes require authentication
router.use(protect);

// Get claims submitted and received by the logged-in user
router.get('/mine', myClaims);

// Get contact details after claim approval
router.get('/:id/contacts', getClaimContacts);

// Submit a claim for a found item
router.post('/:itemId', createClaim);

// Approve or reject a claim
router.patch('/:id', updateClaim);

export default router;