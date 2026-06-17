import { Router } from 'express';
import { createBooking, getBookings, createBookingNaive } from '../controllers/bookingController';

const router = Router();

router.post('/', createBooking);
router.post('/naive', createBookingNaive);
router.get('/', getBookings);

export default router;


