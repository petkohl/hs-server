import { NODE_ENV } from 'config/secrets.ts';

import app from './app.ts';
import { initializeLogger } from './utils/logger.ts';

initializeLogger();

const PORT = process.env.PORT || 4000;

const server = app.listen(
  PORT,
  console.log(
    `Server running in ${NODE_ENV || 'development'} mode on port ${PORT}`
  )
);

// Funktioniert nicht richtig. Fehlermeldung: "server is not defined"
// es müsste oben heißen const server = app.listen usw.
// das funktioniert aber auch nicht
// hier wird beschrieben, wie es funktioniert:
// https://stackoverflow.com/questions/43003870/how-do-i-shut-down-my-express-server-gracefully-when-its-process-is-killed

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  // console.log('unhandled Rejection');
  // console.log(err);
  // console.log(promise);
  console.log(`Error: ${err.message}`);
  console.log(err);
  // Close server & exit process
  server.close(() => process.exit(1));
});
