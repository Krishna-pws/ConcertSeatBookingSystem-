import express from 'express';
import swaggerUi from 'swagger-ui-express';
import sequelize from './config/db';
import './models';
import routes from './routes';
import swaggerDocument from './config/swagger';

const app = express();
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/', routes);

app.get('/health', (_, res) => res.json({ status: 'ok' }));

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  sequelize.authenticate()
    .then(() => {
      console.log('Database connection has been established successfully.');
      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Unable to connect to the database:', err);
      process.exit(1);
    });
}

export default app;
