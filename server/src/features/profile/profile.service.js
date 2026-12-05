import { Profile } from './profile.model.js';

const EMPTY_PROFILE = {
  name: '',
  bio: '',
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
  };
}
