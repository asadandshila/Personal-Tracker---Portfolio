import { CheckSquare, Clock, Pencil, Plus, RefreshCw, Square, Sun, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { FormField } from '../../../../shared/components/FormField';
import { FormModal } from '../../../../shared/components/FormModal';
import { LoadingView } from '../../../../shared/components/LoadingView';
import { useHabits } from '../hooks/useHabits';
import './HabitTrackerView.scss';

export function HabitTrackerView() {
  const {
    habits,
    loading,
    error,
    addHabit,
    editHabit,
    toggleHabit,
    resetAllToday,
    removeHabit,
  } = useHabits();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [taskName, setTaskName] = useState('');
  const [time, setTime] = useState('08:00');
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  if (loading && habits.length === 0) {
    return <LoadingView message="Loading daily habits..." />;
  }

  const completedCount = habits.filter((item) => item.checked).length;
  const totalCount = habits.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  function openCreateModal() {
    setEditingHabit(null);
    setTaskName('');
    setTime('08:00');
    setChecked(false);
    setActionError('');
    setModalVisible(true);
  }

  function openEditModal(habit) {
    setEditingHabit(habit);
    setTaskName(habit.taskName);
    setTime(habit.time);
    setChecked(Boolean(habit.checked));
    setActionError('');
    setModalVisible(true);
  }

  async function handleSave() {
    if (!taskName.trim() || !time.trim()) {
      setActionError('Task Name and Time are required.');
      return;
    }

    setSubmitting(true);
    setActionError('');
    try {
      if (editingHabit) {
        await editHabit(editingHabit.id, {
          taskName: taskName.trim(),
          time: time.trim(),
          checked,
        });
      } else {
        await addHabit({
          taskName: taskName.trim(),
          time: time.trim(),
          checked,
        });
      }
      setModalVisible(false);
    } catch (err) {
      setActionError(err.message || 'Could not save habit.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(habit) {
    if (!window.confirm(`Remove "${habit.taskName}" from daily routine?`)) {
      return;
    }
    try {
      await removeHabit(habit.id);
    } catch (err) {
      setActionError(err.message || 'Could not delete habit.');
    }
  }

  return (
    <div className="habit-tracker">
      <section data-summary>
        <div>
          <div>
            <h4>Daily Routine Check-in</h4>
            <p>
              {completedCount} of {totalCount} completed today ({progressPercent}%)
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetAllToday().catch((err) => setActionError(err.message))}
          >
            <RefreshCw size={14} />
            <span>Reset Day</span>
          </button>
        </div>
        <div data-progress>
          <span style={{ width: `${progressPercent}%` }} />
        </div>
      </section>

      <div data-action-row>
        <h3>Daily Tasks</h3>
        <button type="button" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Add Habit</span>
        </button>
      </div>

      {error || actionError ? <p data-error>{actionError || error}</p> : null}

      {habits.length === 0 ? (
        <EmptyState
          icon={<Sun size={36} />}
          title="No daily habits yet"
          subtitle="Tap Add Habit to build your regular daily check-in list."
        />
      ) : (
        <ul>
          {habits.map((habit) => (
            <li key={habit.id}>
              <button
                type="button"
                data-check
                onClick={() =>
                  toggleHabit(habit).catch((err) => setActionError(err.message))
                }
              >
                <span data-icon data-checked={Boolean(habit.checked)}>
                  {habit.checked ? <CheckSquare size={22} /> : <Square size={22} />}
                </span>
                <div>
                  <strong data-checked={Boolean(habit.checked)}>{habit.taskName}</strong>
                  <div>
                    <Clock size={13} />
                    <span>{habit.time}</span>
                    <span data-status data-checked={Boolean(habit.checked)}>
                      {habit.checked ? 'Checked' : 'Unchecked'}
                    </span>
                  </div>
                </div>
              </button>

              <div data-actions>
                <button
                  type="button"
                  aria-label="Edit habit"
                  onClick={() => openEditModal(habit)}
                >
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  data-delete
                  aria-label="Delete habit"
                  onClick={() => handleDelete(habit)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <FormModal
        visible={modalVisible}
        title={editingHabit ? 'Edit Habit' : 'Add Daily Habit'}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField
          label="Task Name"
          value={taskName}
          onChange={setTaskName}
          placeholder="e.g. Morning Walk"
        />
        <FormField
          label="Time"
          value={time}
          onChange={setTime}
          placeholder="e.g. 07:30 or 07:30 AM"
        />
        <label data-switch>
          <span>Checked for today</span>
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
        </label>
        {actionError ? <p data-error>{actionError}</p> : null}
      </FormModal>
    </div>
  );
}
