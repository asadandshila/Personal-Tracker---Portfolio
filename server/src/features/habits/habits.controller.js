import { validateCreateHabit, validateUpdateHabit } from './habits.validator.js';

export function createHabitsController(habitsService) {
  return {
    async listHabits(_req, res, next) {
      try {
        const habits = await habitsService.listHabits();
        res.json({ habits });
      } catch (error) {
        next(error);
      }
    },

    async createHabit(req, res, next) {
      try {
        const payload = validateCreateHabit(req.body);
        const habit = await habitsService.createHabit(payload);
        res.status(201).json({ habit });
      } catch (error) {
        next(error);
      }
    },

    async updateHabit(req, res, next) {
      try {
        const updates = validateUpdateHabit(req.body);
        const habit = await habitsService.updateHabit(req.params.id, updates);
        res.json({ habit });
      } catch (error) {
        next(error);
      }
    },

    async resetDaily(_req, res, next) {
      try {
        const habits = await habitsService.resetDailyHabits();
        res.json({ habits });
      } catch (error) {
        next(error);
      }
    },

    async deleteHabit(req, res, next) {
      try {
        await habitsService.deleteHabit(req.params.id);
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  };
}
