import { Router } from 'express';
import seatRoutes from './seatRoutes';
import userRoutes from './userRoutes';
import bookingRoutes from './bookingRoutes';

const router = Router();

router.use('/seats', seatRoutes);
router.use('/users', userRoutes);
router.use('/bookings', bookingRoutes);

export default router;
