import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

export function getEnvConfig() {
  const appPassword = process.env.APP_PASSWORD;
  if (!appPassword || !appPassword.trim()) {
    throw new Error('APP_PASSWORD environment variable is required.');
  }

  const port = Number(process.env.PORT || 4000);
  const mongoUri =
    process.env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017/personal_tracker';
  const tokenSecret = process.env.TOKEN_SECRET || 'personal-tracker-secret';

  return {
    port,
    appPassword,
    tokenSecret,
    mongoUri,
  };
}
