import { createApp } from './app.js';
import { getEnvConfig } from './shared/config/env.js';
import { connectDatabase } from './shared/db/connectDatabase.js';

async function startServer() {
  const env = getEnvConfig();
  await connectDatabase(env.mongoUri);

  const { app } = createApp(env);
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`Personal Tracker API listening on http://0.0.0.0:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
