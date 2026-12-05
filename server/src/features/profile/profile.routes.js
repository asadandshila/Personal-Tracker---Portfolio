import { Router } from 'express';
import { uploadImageToCloudinary } from '../../shared/services/cloudinaryService.js';
import { createProfileController } from './profile.controller.js';
import { Profile } from './profile.model.js';
import { createProfileService } from './profile.service.js';

export function createProfileRoutes(ProfileModel = Profile, requireAuth = null, options = {}) {
  const router = Router();
  const service = createProfileService(ProfileModel);
  const uploadAvatarFn =
    options.uploadAvatar ||
    ((imageDataUri) =>
      uploadImageToCloudinary({
        cloudinaryUrl: options.cloudinaryUrl,
        imageDataUri,
      }));
  const controller = createProfileController(service, uploadAvatarFn);

  const protect = requireAuth ? [requireAuth] : [];

  router.get('/', controller.getProfile);
  router.put('/', ...protect, controller.updateProfile);
  router.post('/avatar', ...protect, controller.uploadAvatar);
  router.delete('/avatar', ...protect, controller.deleteAvatar);

  return router;
}
