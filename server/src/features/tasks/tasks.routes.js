import { Router } from 'express';
import { Task } from './task.model.js';
import { createTasksController } from './tasks.controller.js';
import { createTasksService } from './tasks.service.js';

export function createTasksRoutes(TaskModel = Task) {
  const router = Router();
  const service = createTasksService(TaskModel);
  const controller = createTasksController(service);

  router.get('/', controller.listTasks);
  router.post('/', controller.createTask);
  router.patch('/:id', controller.updateTask);
  router.delete('/:id', controller.deleteTask);

  return router;
}
