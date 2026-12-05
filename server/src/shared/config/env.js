import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const DEFAULT_CORS_ORIGINS = [
  'https://web.asad.suyena.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

export function parseCorsOrigins(rawValue) {
  const configured = String(rawValue || '')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (configured.includes('*')) {
    return ['*'];
  }

  return Array.from(new Set([...DEFAULT_CORS_ORIGINS, ...configured]));
}

export function getEnvConfig() {
  const appPassword = process.env.APP_PASSWORD;
  if (!appPassword || !appPassword.trim()) {
    throw new Error('APP_PASSWORD environment variable is required.');
  }

  const port = Number(process.env.PORT || 4000);
  const mongoUri =
    process.env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017/personal_tracker';
  const tokenSecret = process.env.TOKEN_SECRET || 'personal-tracker-secret';
  const corsOrigins = parseCorsOrigins(process.env.CORS_ORIGINS);
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim() || '';

  return {
    port,
    appPassword,
    tokenSecret,
    mongoUri,
    corsOrigins,
    cloudinaryUrl,
  };
}
