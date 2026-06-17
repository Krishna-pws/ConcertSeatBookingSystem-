import { Router } from 'express';
import { bulkCreateUsers, getUsers } from '../controllers/userController';

const router = Router();

router.post('/bulk', bulkCreateUsers);
router.get('/', getUsers);

export default router;


