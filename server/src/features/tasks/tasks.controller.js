import { validateCreateTask, validateUpdateTask } from './tasks.validator.js';

export function createTasksController(tasksService) {
  return {
    async listTasks(req, res, next) {
      try {
        const order = req.query.sort === 'desc' ? 'desc' : 'asc';
        const tasks = await tasksService.listTasks(order);
        res.json({ tasks });
      } catch (error) {
        next(error);
      }
    },

    async createTask(req, res, next) {
      try {
        const payload = validateCreateTask(req.body);
        const result = await tasksService.createTask(payload);
        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    },

    async updateTask(req, res, next) {
      try {
        const updates = validateUpdateTask(req.body);
        const result = await tasksService.updateTask(req.params.id, updates);
        res.json(result);
      } catch (error) {
        next(error);
      }
    },

    async deleteTask(req, res, next) {
      try {
        const result = await tasksService.deleteTask(req.params.id);
        res.json(result);
      } catch (error) {
        next(error);
      }
    },
  };
}
