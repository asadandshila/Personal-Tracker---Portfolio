import { Router } from 'express';
import { createProfileController } from './profile.controller.js';
import { Profile } from './profile.model.js';
import { createProfileService } from './profile.service.js';

export function createProfileRoutes(ProfileModel = Profile) {
  const router = Router();
  const service = createProfileService(ProfileModel);
  const controller = createProfileController(service);

  router.get('/', controller.getProfile);
  router.put('/', controller.updateProfile);

  return router;
}
