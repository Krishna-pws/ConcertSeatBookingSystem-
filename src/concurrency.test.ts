import request from 'supertest';
import app from './app';
import sequelize from './config/db';
import { Seat, User } from './models';

describe('Concert Booking Concurrency Tests', () => {
  let seat: any;
  let users: any[];
  const userCount = 100;

  beforeAll(async () => {
    await sequelize.authenticate();
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await sequelize.query('TRUNCATE TABLE bookings, seats, users RESTART IDENTITY CASCADE;');

    seat = await Seat.create({ seatLabel: 'A-1' });

    const userPromises = [];
    for (let i = 1; i <= userCount; i++) {
      userPromises.push({ name: `User ${i}` });
    }
    users = await User.bulkCreate(userPromises);
  });

  test('POST /bookings/naive - Naive implementation exposes double-booking (assert exactly one succeeds, should fail because > 1 succeeds)', async () => {
    const bookingPromises = users.map((user) =>
      request(app)
        .post('/bookings/naive')
        .send({
          seatId: seat.id,
          userId: user.id,
        })
    );

    const responses = await Promise.all(bookingPromises);
    const successResponses = responses.filter((r) => r.status === 201);
    const conflictResponses = responses.filter((r) => r.status === 409);
    const errorResponses = responses.filter((r) => r.status === 500);

    console.log('--- Naive Booking Concurrency Results ---');
    console.log(`Success (201):  ${successResponses.length}`);
    console.log(`Conflict (409): ${conflictResponses.length}`);
    console.log(`Error (500):    ${errorResponses.length}`);
    console.log('-----------------------------------------');

    expect(successResponses.length).toBe(1);
  });

  test('POST /bookings - Safe (Pessimistic Locking) implementation prevents double-booking (exactly one succeeds)', async () => {
    const bookingPromises = users.map((user) =>
      request(app)
        .post('/bookings')
        .send({
          seatId: seat.id,
          userId: user.id,
        })
    );

    const responses = await Promise.all(bookingPromises);
    const successResponses = responses.filter((r) => r.status === 201);
    const conflictResponses = responses.filter((r) => r.status === 409);
    const errorResponses = responses.filter((r) => r.status === 500);

    console.log('--- Safe Booking Concurrency Results ---');
    console.log(`Success (201):  ${successResponses.length}`);
    console.log(`Conflict (409): ${conflictResponses.length}`);
    console.log(`Error (500):    ${errorResponses.length}`);
    console.log('----------------------------------------');

    expect(successResponses.length).toBe(1);
    expect(conflictResponses.length).toBe(userCount - 1);
    expect(errorResponses.length).toBe(0);
  });
});
