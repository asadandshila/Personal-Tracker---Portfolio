import cors from 'cors';
import express from 'express';
import { createAuthRoutes } from './features/auth/auth.routes.js';
import { FinanceTransaction } from './features/finance/finance.model.js';
import { createFinanceRoutes } from './features/finance/finance.routes.js';
import { Habit } from './features/habits/habit.model.js';
import { createHabitsRoutes } from './features/habits/habits.routes.js';
import { Profile } from './features/profile/profile.model.js';
import { createProfileRoutes } from './features/profile/profile.routes.js';
import { Task } from './features/tasks/task.model.js';
import { createTasksRoutes } from './features/tasks/tasks.routes.js';
import { parseCorsOrigins } from './shared/config/env.js';
import { createAuthMiddleware } from './shared/middleware/authMiddleware.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';

function createCorsOptions(env) {
  const allowedOrigins =
    Array.isArray(env?.corsOrigins) && env.corsOrigins.length > 0
      ? env.corsOrigins.map((item) => String(item).trim().replace(/\/+$/, ''))
      : parseCorsOrigins();

  return {
    origin(origin, callback) {
      // Allow native mobile clients and direct CLI/health requests without an Origin header.
      if (!origin || allowedOrigins.includes('*')) {
        callback(null, true);
        return;
      }

      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        callback(null, true);
        return;
      }

      const err = new Error(`Origin not allowed by CORS: ${origin}`);
      err.statusCode = 403;
      callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 204,
  };
}

export function createApp(env, models = {}) {
  const app = express();
  const requireAuth = createAuthMiddleware(env);
  const corsMiddleware = cors(createCorsOptions(env));

  const profileModel = models.Profile || Profile;
  const habitModel = models.Habit || Habit;
  const financeModel = models.FinanceTransaction || FinanceTransaction;
  const taskModel = models.Task || Task;

  app.use(corsMiddleware);
  app.options('*', corsMiddleware);
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'personal-tracker-api' });
  });

  app.use('/api/auth', createAuthRoutes(env, requireAuth));
  app.use(
    '/api/profile',
    createProfileRoutes(profileModel, requireAuth, {
      cloudinaryUrl: env?.cloudinaryUrl,
      uploadAvatar: models.uploadAvatar,
    }),
  );
  app.use('/api/habits', requireAuth, createHabitsRoutes(habitModel));
  app.use('/api/finance', requireAuth, createFinanceRoutes(financeModel));
  app.use('/api/tasks', requireAuth, createTasksRoutes(taskModel));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app };
}
