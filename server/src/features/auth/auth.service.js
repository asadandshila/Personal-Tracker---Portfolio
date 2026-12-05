import bcrypt from 'bcryptjs';
import { AppError } from '../../shared/errors/AppError.js';
import { generateAuthToken } from './auth.token.js';

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$.{53}$/;
const SALT_ROUNDS = 10;
const passwordHashCache = new Map();

async function getPasswordHash(expectedPassword) {
  if (BCRYPT_HASH_PATTERN.test(expectedPassword)) {
    return expectedPassword;
  }
  if (!passwordHashCache.has(expectedPassword)) {
    passwordHashCache.set(expectedPassword, await bcrypt.hash(expectedPassword, SALT_ROUNDS));
  }
  return passwordHashCache.get(expectedPassword);
}

export async function verifyEnvPassword(candidatePassword, expectedPassword) {
  if (typeof candidatePassword !== 'string' || candidatePassword.length === 0) {
    return false;
  }
  const passwordHash = await getPasswordHash(expectedPassword);
  return bcrypt.compare(candidatePassword, passwordHash);
}

export async function loginWithPassword(password, env) {
  const isValid = await verifyEnvPassword(password, env.appPassword);
  if (!isValid) {
    throw new AppError('Invalid password.', 401);
  }
  return generateAuthToken(env);
}
