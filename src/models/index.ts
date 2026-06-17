import User from './User';
import Seat from './Seat';
import Booking from './Booking';

User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Seat.hasMany(Booking, { foreignKey: 'seatId', as: 'bookings' });
Booking.belongsTo(Seat, { foreignKey: 'seatId', as: 'seat' });

export {
  User,
  Seat,
  Booking,
};
