import { getTodayDateString } from '../../shared/db/connectDatabase.js';
import { AppError } from '../../shared/errors/AppError.js';
import { Habit } from './habit.model.js';

export function createHabitsService(HabitModel = Habit) {
  return {
    async listHabits() {
      const today = getTodayDateString();
      await HabitModel.updateMany(
        { lastCheckedDate: { $ne: today } },
        { $set: { checked: false, lastCheckedDate: today } },
      );
      return HabitModel.find({}).sort({ time: 1, createdAt: 1 });
    },

    async createHabit({ taskName, time, checked }) {
      const today = getTodayDateString();
      return HabitModel.create({
        taskName,
        time,
        checked,
        lastCheckedDate: today,
      });
    },

    async updateHabit(id, updates) {
      const today = getTodayDateString();
      const updatedHabit = await HabitModel.findByIdAndUpdate(
        id,
        {
          $set: {
            ...updates,
            lastCheckedDate: today,
          },
        },
        { new: true, runValidators: true },
      );

      if (!updatedHabit) {
        throw new AppError(`Habit not found: ${id}`, 404);
      }
      return updatedHabit;
    },

    async resetDailyHabits() {
      const today = getTodayDateString();
      await HabitModel.updateMany(
        {},
        { $set: { checked: false, lastCheckedDate: today } },
      );
      return HabitModel.find({}).sort({ time: 1, createdAt: 1 });
    },

    async deleteHabit(id) {
      const deleted = await HabitModel.findByIdAndDelete(id);
      if (!deleted) {
        throw new AppError(`Habit not found: ${id}`, 404);
      }
    },
  };
}
