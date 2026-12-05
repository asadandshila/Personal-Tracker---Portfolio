import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  deleteProfileAvatar,
  fetchProfile,
  saveProfile,
  uploadProfileAvatar,
} from '../services/profileApi';

const ProfileContext = createContext(null);

function useProfileState() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchProfile();
      setProfile(res.profile);
    } catch (err) {
      setError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = useCallback(async (nextProfile) => {
    setSaving(true);
    setError('');
    try {
      const res = await saveProfile(nextProfile);
      setProfile(res.profile);
      return res.profile;
    } catch (err) {
      setError(err.message || 'Failed to save profile.');
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const uploadAvatar = useCallback(async (imageDataUri) => {
    setUploadingAvatar(true);
    setError('');
    try {
      const res = await uploadProfileAvatar(imageDataUri);
      setProfile(res.profile);
      return res.profile;
    } catch (err) {
      setError(err.message || 'Failed to upload profile photo.');
      throw err;
    } finally {
      setUploadingAvatar(false);
    }
  }, []);

  const removeAvatar = useCallback(async () => {
    setUploadingAvatar(true);
    setError('');
    try {
      const res = await deleteProfileAvatar();
      setProfile(res.profile);
      return res.profile;
    } catch (err) {
      setError(err.message || 'Failed to remove profile photo.');
      throw err;
    } finally {
      setUploadingAvatar(false);
    }
  }, []);

  return {
    profile,
    loading,
    saving,
    uploadingAvatar,
    error,
    refresh: load,
    updateProfile: update,
    uploadAvatar,
    removeAvatar,
  };
}

export function ProfileProvider({ children }) {
  const value = useProfileState();
  return createElement(ProfileContext.Provider, { value }, children);
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }
  return context;
}
