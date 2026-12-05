import { AppError } from '../../shared/errors/AppError.js';
import { verifyAuthToken } from '../../features/auth/auth.token.js';

export function createAuthMiddleware(env) {
  return function requireAuth(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authorization Bearer token is required.', 401));
    }

    const token = authHeader.slice('Bearer '.length).trim();
    try {
      req.auth = verifyAuthToken(token, env);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
