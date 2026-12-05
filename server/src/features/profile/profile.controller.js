import { validateProfileUpdate } from './profile.validator.js';

export function createProfileController(profileService) {
  return {
    async getProfile(_req, res, next) {
      try {
        const profile = await profileService.getProfile();
        res.json({ profile });
      } catch (error) {
        next(error);
      }
    },

    async updateProfile(req, res, next) {
      try {
        const validated = validateProfileUpdate(req.body);
        const profile = await profileService.updateProfile(validated);
        res.json({ profile });
      } catch (error) {
        next(error);
      }
    },
  };
}
