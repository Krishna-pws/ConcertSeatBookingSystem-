import { Request, Response } from 'express';
import sequelize from '../config/db';
import { Seat, Booking, User } from '../models';

export async function createBooking(req: Request, res: Response): Promise<void> {
  const { seatId, userId } = req.body;

  if (typeof seatId !== 'number' || typeof userId !== 'number') {
    res.status(400).json({ error: 'seatId and userId must be numbers.' });
    return;
  }

  try {
    const result = await sequelize.transaction(async (t) => {
      const user = await User.findByPk(userId, { transaction: t });
      if (!user) {
        return { status: 404, error: `User with ID ${userId} does not exist.` };
      }

      const seat = await Seat.findByPk(seatId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!seat) {
        return { status: 404, error: `Seat with ID ${seatId} does not exist.` };
      }

      const existingBooking = await Booking.findOne({
        where: { seatId },
        transaction: t,
      });

      if (existingBooking) {
        return { status: 409, error: 'Seat is already booked.' };
      }

      const booking = await Booking.create(
        { seatId, userId },
        { transaction: t }
      );

      return { status: 201, booking };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.status(201).json({
      message: 'Booking created successfully.',
      booking: result.booking,
    });
  } catch (error: any) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(409).json({ error: 'Seat is already booked.' });
      return;
    }

    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking.', details: error.message });
  }
}

export async function getBookings(req: Request, res: Response): Promise<void> {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: Seat, as: 'seat' },
        { model: User, as: 'user' },
      ],
      order: [['id', 'ASC']],
    });
    res.status(200).json(bookings);
  } catch (error: any) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings.', details: error.message });
  }
}

export async function createBookingNaive(req: Request, res: Response): Promise<void> {
  const { seatId, userId } = req.body;

  if (typeof seatId !== 'number' || typeof userId !== 'number') {
    res.status(400).json({ error: 'seatId and userId must be numbers.' });
    return;
  }

  try {
    const user = await User.findByPk(userId);
    if (!user) {
      res.status(404).json({ error: `User with ID ${userId} does not exist.` });
      return;
    }

    const seat = await Seat.findByPk(seatId);
    if (!seat) {
      res.status(404).json({ error: `Seat with ID ${seatId} does not exist.` });
      return;
    }

    const existingBooking = await Booking.findOne({
      where: { seatId },
    });

    if (existingBooking) {
      res.status(409).json({ error: 'Seat is already booked.' });
      return;
    }

    await new Promise(r => setTimeout(r, 50));

    const booking = await Booking.create({ seatId, userId });

    res.status(201).json({
      message: 'Booking created successfully (naive).',
      booking,
    });
  } catch (error: any) {
    console.error('Error in naive booking:', error);
    res.status(500).json({ error: 'Failed to create booking (naive).', details: error.message });
  }
}



