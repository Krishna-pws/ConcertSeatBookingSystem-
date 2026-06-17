import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export interface SeatAttributes {
  id?: number;
  seatLabel: string;
}

export class Seat extends Model<SeatAttributes> implements SeatAttributes {
  public id!: number;
  public seatLabel!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Seat.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    seatLabel: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'seats',
    underscored: true,
  }
);

export default Seat;