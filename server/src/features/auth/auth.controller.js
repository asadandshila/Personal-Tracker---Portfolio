import { loginWithPassword } from './auth.service.js';
import { AppError } from '../../shared/errors/AppError.js';

export function createAuthController(env) {
  return {
    async login(req, res, next) {
      try {
        const { password } = req.body || {};
        if (typeof password !== 'string' || password.length === 0) {
          throw new AppError('Password is required.', 400);
        }
        const session = await loginWithPassword(password, env);
        res.status(200).json({
          authenticated: true,
          ...session,
        });
      } catch (error) {
        next(error);
      }
    },

    verify(req, res) {
      res.status(200).json({
        authenticated: true,
        expiresAt: new Date(req.auth.exp * 1000).toISOString(),
      });
    },
  };
}
