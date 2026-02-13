import express from 'express';
import { config } from './config';
import { mountRoutes } from './app/appRoutes';

const app = express();
app.use(express.json());

mountRoutes(app);

app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
});
