import { useCallback, useEffect, useState } from 'react';
import {
  createHabit,
  deleteHabit,
  fetchHabits,
  resetDailyHabits,
  updateHabit,
} from '../services/habitsApi';

export function useHabits() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchHabits();
      setHabits(res.habits || []);
    } catch (err) {
      setError(err.message || 'Failed to load habits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addHabit = useCallback(async (payload) => {
    const res = await createHabit(payload);
    setHabits((prev) =>
      [...prev, res.habit].sort((a, b) => a.time.localeCompare(b.time)),
    );
    return res.habit;
  }, []);

  const editHabit = useCallback(async (id, updates) => {
    const res = await updateHabit(id, updates);
    setHabits((prev) =>
      prev
        .map((item) => (item.id === id ? res.habit : item))
        .sort((a, b) => a.time.localeCompare(b.time)),
    );
    return res.habit;
  }, []);

  const toggleHabit = useCallback(async (habit) => {
    const nextChecked = !habit.checked;
    setHabits((prev) =>
      prev.map((item) => (item.id === habit.id ? { ...item, checked: nextChecked } : item)),
    );
    try {
      const res = await updateHabit(habit.id, { checked: nextChecked });
      setHabits((prev) =>
        prev.map((item) => (item.id === habit.id ? res.habit : item)),
      );
    } catch (err) {
      setHabits((prev) =>
        prev.map((item) => (item.id === habit.id ? { ...item, checked: habit.checked } : item)),
      );
      throw err;
    }
  }, []);

  const resetAllToday = useCallback(async () => {
    const res = await resetDailyHabits();
    setHabits(res.habits || []);
  }, []);

  const removeHabit = useCallback(async (id) => {
    await deleteHabit(id);
    setHabits((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    habits,
    loading,
    error,
    refresh: load,
    addHabit,
    editHabit,
    toggleHabit,
    resetAllToday,
    removeHabit,
  };
}
