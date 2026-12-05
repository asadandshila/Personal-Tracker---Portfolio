import { Profile } from './profile.model.js';

const EMPTY_PROFILE = {
  name: '',
  bio: '',
  avatarUrl: '',
  addresses: [],
  education: [],
};

export function createProfileService(ProfileModel = Profile) {
  return {
    async getProfile() {
      const profile = await ProfileModel.findOne({ ownerKey: 'owner' });
      return profile || EMPTY_PROFILE;
    },

    async updateProfile(profilePayload) {
      return ProfileModel.findOneAndUpdate(
        { ownerKey: 'owner' },
        { $set: profilePayload },
        { new: true, upsert: true, runValidators: true },
      );
    },

    async updateAvatar(avatarUrl) {
      const existing = await ProfileModel.findOne({ ownerKey: 'owner' });
      const updates = existing ? { avatarUrl } : { avatarUrl, name: 'Personal Profile' };
      return ProfileModel.findOneAndUpdate(
        { ownerKey: 'owner' },
        { $set: updates },
        { new: true, upsert: true, runValidators: true },
      );
    },
  };
}
