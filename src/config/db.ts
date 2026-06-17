import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';


dotenv.config();

const dbName = process.env.DB_NAME || 'concert_booking';
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || '';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '5432', 10);

export const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: 'postgres',
  logging: console.log, 
  define: {
    timestamps: true,
    underscored: true,
  },
});

export default sequelize;
