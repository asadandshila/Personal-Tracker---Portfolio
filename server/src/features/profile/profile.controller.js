import { validateAvatarUpload, validateProfileUpdate } from './profile.validator.js';

export function createProfileController(profileService, uploadAvatarFn) {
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

    async uploadAvatar(req, res, next) {
      try {
        if (!uploadAvatarFn) {
          throw new Error('Avatar uploader is not configured.');
        }
        const imageDataUri = validateAvatarUpload(req.body);
        const avatarUrl = await uploadAvatarFn(imageDataUri);
        const profile = await profileService.updateAvatar(avatarUrl);
        res.json({ profile, avatarUrl });
      } catch (error) {
        next(error);
      }
    },

    async deleteAvatar(_req, res, next) {
      try {
        const profile = await profileService.updateAvatar('');
        res.json({ profile, avatarUrl: '' });
      } catch (error) {
        next(error);
      }
    },
  };
}
