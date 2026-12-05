import jwt from 'jsonwebtoken';
import { AppError } from '../../shared/errors/AppError.js';

const TOKEN_EXPIRES_IN = '7d';

function getSigningKey(env) {
  return `${env.tokenSecret}:${env.appPassword}`;
}

export function generateAuthToken(env) {
  const token = jwt.sign({ sub: 'owner' }, getSigningKey(env), {
    expiresIn: TOKEN_EXPIRES_IN,
  });
  const decoded = jwt.decode(token);

  return {
    token,
    expiresAt: new Date(decoded.exp * 1000).toISOString(),
  };
}

export function verifyAuthToken(token, env) {
  if (typeof token !== 'string' || token.trim().length === 0) {
    throw new AppError('Invalid authentication token.', 401);
  }

  try {
    return jwt.verify(token, getSigningKey(env));
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Authentication token has expired.', 401);
    }
    throw new AppError('Invalid authentication token.', 401);
  }
}
