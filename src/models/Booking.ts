import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export interface BookingAttributes {
  id?: number;
  seatId: number;
  userId: number;
}

export class Booking extends Model<BookingAttributes> implements BookingAttributes {
  public id!: number;
  public seatId!: number;
  public userId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Booking.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    seatId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'seats',
        key: 'id',
      },
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'bookings',
    underscored: true,
  }
);

export default Booking;