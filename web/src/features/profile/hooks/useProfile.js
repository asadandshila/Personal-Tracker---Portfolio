import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { fetchProfile, saveProfile } from '../services/profileApi';

const ProfileContext = createContext(null);

function useProfileState() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  return {
    profile,
    loading,
    saving,
    error,
    refresh: load,
    updateProfile: update,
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
