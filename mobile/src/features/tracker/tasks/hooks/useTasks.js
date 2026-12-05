import { useCallback, useEffect, useState } from 'react';
import { createTask, deleteTask, fetchTasks, updateTask } from '../services/tasksApi';

function sortTasksList(list, sortOrder) {
  const multiplier = sortOrder === 'desc' ? -1 : 1;
  return [...list].sort((a, b) => {
    const diff = Date.parse(a.dateTime) - Date.parse(b.dateTime);
    if (diff !== 0) {
      return diff * multiplier;
    }
    return a.name.localeCompare(b.name);
  });
}

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    async (order = sortOrder) => {
      setLoading(true);
      setError('');
      try {
        const res = await fetchTasks(order);
        setTasks(sortTasksList(res.tasks || [], order));
      } catch (err) {
        setError(err.message || 'Failed to load tasks.');
      } finally {
        setLoading(false);
      }
    },
    [sortOrder],
  );

  useEffect(() => {
    load(sortOrder);
  }, [load, sortOrder]);

  const toggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  }, []);

  const addTask = useCallback(
    async (payload) => {
      const res = await createTask(payload);
      setTasks(sortTasksList(res.tasks || [], sortOrder));
      return res.task;
    },
    [sortOrder],
  );

  const editTask = useCallback(
    async (id, updates) => {
      const res = await updateTask(id, updates);
      setTasks(sortTasksList(res.tasks || [], sortOrder));
      return res.task;
    },
    [sortOrder],
  );

  const toggleTask = useCallback(
    async (task) => {
      const nextChecked = !task.checked;
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? { ...item, checked: nextChecked } : item)),
      );
      try {
        const res = await updateTask(task.id, { checked: nextChecked });
        setTasks(sortTasksList(res.tasks || [], sortOrder));
      } catch (err) {
        setTasks((prev) =>
          prev.map((item) => (item.id === task.id ? { ...item, checked: task.checked } : item)),
        );
        throw err;
      }
    },
    [sortOrder],
  );

  const removeTask = useCallback(
    async (id) => {
      const res = await deleteTask(id);
      setTasks(sortTasksList(res.tasks || [], sortOrder));
    },
    [sortOrder],
  );

  return {
    tasks,
    sortOrder,
    loading,
    error,
    refresh: () => load(sortOrder),
    toggleSortOrder,
    addTask,
    editTask,
    toggleTask,
    removeTask,
  };
}
