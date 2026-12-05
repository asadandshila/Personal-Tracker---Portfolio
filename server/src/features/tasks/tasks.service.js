import { AppError } from '../../shared/errors/AppError.js';
import { Task } from './task.model.js';

export function createTasksService(TaskModel = Task) {
  return {
    async listTasks(order = 'asc') {
      const sortDirection = order === 'desc' ? -1 : 1;
      return TaskModel.find({}).sort({ dateTime: sortDirection, name: 1 });
    },

    async createTask({ name, checked, dateTime }) {
      const task = await TaskModel.create({
        name,
        checked,
        dateTime,
      });
      const tasks = await this.listTasks('asc');
      return { task, tasks };
    },

    async updateTask(id, updates) {
      const task = await TaskModel.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true },
      );

      if (!task) {
        throw new AppError(`Task not found: ${id}`, 404);
      }

      const tasks = await this.listTasks('asc');
      return { task, tasks };
    },

    async deleteTask(id) {
      const deleted = await TaskModel.findByIdAndDelete(id);
      if (!deleted) {
        throw new AppError(`Task not found: ${id}`, 404);
      }

      const tasks = await this.listTasks('asc');
      return { tasks };
    },
  };
}
