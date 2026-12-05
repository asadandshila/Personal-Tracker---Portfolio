import { Router } from 'express';
import { createAuthController } from './auth.controller.js';

export function createAuthRoutes(env, requireAuth) {
  const router = Router();
  const controller = createAuthController(env);

  router.post('/login', controller.login);
  router.get('/verify', requireAuth, controller.verify);

  return router;
}
