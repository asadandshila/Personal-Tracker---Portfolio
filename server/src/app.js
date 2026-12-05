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
import { createAuthMiddleware } from './shared/middleware/authMiddleware.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';

export function createApp(env, models = {}) {
  const app = express();
  const requireAuth = createAuthMiddleware(env);

  const profileModel = models.Profile || Profile;
  const habitModel = models.Habit || Habit;
  const financeModel = models.FinanceTransaction || FinanceTransaction;
  const taskModel = models.Task || Task;

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'personal-tracker-api' });
  });

  app.use('/api/auth', createAuthRoutes(env, requireAuth));
  app.use('/api/profile', requireAuth, createProfileRoutes(profileModel));
  app.use('/api/habits', requireAuth, createHabitsRoutes(habitModel));
  app.use('/api/finance', requireAuth, createFinanceRoutes(financeModel));
  app.use('/api/tasks', requireAuth, createTasksRoutes(taskModel));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app };
}
