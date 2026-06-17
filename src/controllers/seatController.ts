import { Request, Response } from 'express';
import sequelize from '../config/db';
import { Seat, Booking } from '../models';
import { getRowLabel } from '../utils/seat';

export async function generateSeats(req: Request, res: Response): Promise<void> {
  const { rows, columns } = req.body;

  if (typeof rows !== 'number' || typeof columns !== 'number' || rows <= 0 || columns <= 0) {
    res.status(400).json({ error: 'Rows and columns must be positive integers.' });
    return;
  }

  try {
    await sequelize.transaction(async (t) => {
      await sequelize.query('TRUNCATE TABLE bookings, seats RESTART IDENTITY CASCADE;', { transaction: t });

      const seatsToCreate = [];
      for (let r = 0; r < rows; r++) {
        const rowLabel = getRowLabel(r);
        for (let c = 1; c <= columns; c++) {
          seatsToCreate.push({
            seatLabel: `${rowLabel}-${c}`,
          });
        }
      }

      await Seat.bulkCreate(seatsToCreate, { transaction: t });
    });

    res.status(201).json({
      message: `Successfully generated a grid of ${rows}x${columns} (${rows * columns} seats). Existing seats and bookings were wiped.`,
    });
  } catch (error: any) {
    console.error('Error generating seat grid:', error);
    res.status(500).json({ error: 'Failed to generate seat grid.', details: error.message });
  }
}

export async function getSeats(req: Request, res: Response): Promise<void> {
  const { available } = req.query;

  try {
    const seats = await Seat.findAll({
      include: [
        {
          model: Booking,
          as: 'bookings',
          required: false,
        },
      ],
      order: [['id', 'ASC']],
    });

    let mappedSeats = seats.map((seat: any) => {
      const isBooked = seat.bookings && seat.bookings.length > 0;
      return {
        id: seat.id,
        seatLabel: seat.seatLabel,
        status: isBooked ? 'BOOKED' : 'AVAILABLE',
        booking: isBooked
          ? {
            id: seat.bookings[0].id,
            userId: seat.bookings[0].userId,
            createdAt: seat.bookings[0].createdAt,
          }
          : null,
      };
    });

    if (available === 'true') {
      mappedSeats = mappedSeats.filter((s) => s.status === 'AVAILABLE');
    }

    res.status(200).json(mappedSeats);
  } catch (error: any) {
    console.error('Error fetching seats:', error);
    res.status(500).json({ error: 'Failed to fetch seats.', details: error.message });
  }
}
