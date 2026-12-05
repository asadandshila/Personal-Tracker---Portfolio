import { Profile } from './profile.model.js';

export function createProfileService(ProfileModel = Profile) {
  return {
    async getProfile() {
      let profile = await ProfileModel.findOne({ ownerKey: 'owner' });
      if (!profile) {
        profile = await ProfileModel.create({
          ownerKey: 'owner',
          name: 'Your Name',
          bio: 'Building meaningful habits, finances, and daily momentum.',
          addresses: [],
          education: [],
        });
      }
      return profile;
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
