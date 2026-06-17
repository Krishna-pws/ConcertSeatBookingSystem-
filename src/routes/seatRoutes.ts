import { Router } from 'express';
import { generateSeats, getSeats } from '../controllers/seatController';

const router = Router();

router.post('/generate', generateSeats);
router.get('/', getSeats);

export default router;
