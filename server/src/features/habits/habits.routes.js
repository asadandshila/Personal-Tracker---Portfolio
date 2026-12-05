import { Router } from 'express';
import { Habit } from './habit.model.js';
import { createHabitsController } from './habits.controller.js';
import { createHabitsService } from './habits.service.js';

export function createHabitsRoutes(HabitModel = Habit) {
  const router = Router();
  const service = createHabitsService(HabitModel);
  const controller = createHabitsController(service);

  router.get('/', controller.listHabits);
  router.post('/', controller.createHabit);
  router.post('/reset-daily', controller.resetDaily);
  router.patch('/:id', controller.updateHabit);
  router.delete('/:id', controller.deleteHabit);

  return router;
}
