import { ArrowUpDown, Calendar, CheckSquare, Pencil, Plus, Square, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { FormField } from '../../../../shared/components/FormField';
import { FormModal } from '../../../../shared/components/FormModal';
import { LoadingView } from '../../../../shared/components/LoadingView';
import { useTasks } from '../hooks/useTasks';
import './TaskTrackerView.scss';

function toLocalDateParts(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const year = safeDate.getFullYear();
  const month = String(safeDate.getMonth() + 1).padStart(2, '0');
  const day = String(safeDate.getDate()).padStart(2, '0');
  const hours = String(safeDate.getHours()).padStart(2, '0');
  const minutes = String(safeDate.getMinutes()).padStart(2, '0');
  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${hours}:${minutes}`,
  };
}

function buildIsoFromParts(dateStr, timeStr) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!dateMatch || !timeMatch) {
    return null;
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  const combined = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (Number.isNaN(combined.getTime())) {
    return null;
  }
  return combined.toISOString();
}

function formatDisplayDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TaskTrackerView() {
  const {
    tasks,
    sortOrder,
    loading,
    error,
    toggleSortOrder,
    addTask,
    editTask,
    toggleTask,
    removeTask,
  } = useTasks();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [name, setName] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  if (loading && tasks.length === 0) {
    return <LoadingView message="Loading tasks..." />;
  }

  function applyPreset(offsetHours, fixedHour = null) {
    const target = new Date(Date.now() + offsetHours * 3600 * 1000);
    if (fixedHour !== null) {
      target.setHours(fixedHour, 0, 0, 0);
    }
    const parts = toLocalDateParts(target.toISOString());
    setDateInput(parts.dateStr);
    setTimeInput(parts.timeStr);
  }

  function openCreateModal() {
    const parts = toLocalDateParts(new Date().toISOString());
    setEditingTask(null);
    setName('');
    setDateInput(parts.dateStr);
    setTimeInput(parts.timeStr);
    setChecked(false);
    setActionError('');
    setModalVisible(true);
  }

  function openEditModal(task) {
    const parts = toLocalDateParts(task.dateTime);
    setEditingTask(task);
    setName(task.name);
    setDateInput(parts.dateStr);
    setTimeInput(parts.timeStr);
    setChecked(Boolean(task.checked));
    setActionError('');
    setModalVisible(true);
  }

  async function handleSave() {
    if (!name.trim()) {
      setActionError('Task name is required.');
      return;
    }

    const isoDateTime = buildIsoFromParts(dateInput, timeInput);
    if (!isoDateTime) {
      setActionError('Enter date as YYYY-MM-DD and time as HH:MM (24-hour).');
      return;
    }

    setSubmitting(true);
    setActionError('');
    try {
      const payload = {
        name: name.trim(),
        dateTime: isoDateTime,
        checked,
      };
      if (editingTask) {
        await editTask(editingTask.id, payload);
      } else {
        await addTask(payload);
      }
      setModalVisible(false);
    } catch (err) {
      setActionError(err.message || 'Could not save task.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete "${task.name}"?`)) {
      return;
    }
    try {
      await removeTask(task.id);
    } catch (err) {
      setActionError(err.message || 'Could not delete task.');
    }
  }

  const remainingCount = tasks.filter((item) => !item.checked).length;

  return (
    <div className="task-tracker">
      <section data-top>
        <div>
          <h4>Scheduled Tasks</h4>
          <p>
            {remainingCount} pending · {tasks.length} total
          </p>
        </div>
        <button type="button" onClick={toggleSortOrder}>
          <ArrowUpDown size={14} />
          <span>{sortOrder === 'asc' ? 'Earliest First' : 'Latest First'}</span>
        </button>
      </section>

      <div data-action-row>
        <h3>Date-Time Sorted List</h3>
        <button type="button" onClick={openCreateModal}>
          <Plus size={16} />
          <span>Add Task</span>
        </button>
      </div>

      {error || actionError ? <p data-error>{actionError || error}</p> : null}

      {tasks.length === 0 ? (
        <EmptyState
          icon={<Calendar size={36} />}
          title="No tasks scheduled"
          subtitle="Tap Add Task to create a date-time sorted task."
        />
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                data-check
                onClick={() =>
                  toggleTask(task).catch((err) => setActionError(err.message))
                }
              >
                <span data-icon data-checked={Boolean(task.checked)}>
                  {task.checked ? <CheckSquare size={22} /> : <Square size={22} />}
                </span>
                <div>
                  <strong data-checked={Boolean(task.checked)}>{task.name}</strong>
                  <div>
                    <Calendar size={13} />
                    <span>{formatDisplayDateTime(task.dateTime)}</span>
                  </div>
                </div>
              </button>

              <div data-actions>
                <button
                  type="button"
                  aria-label="Edit task"
                  onClick={() => openEditModal(task)}
                >
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  data-delete
                  aria-label="Delete task"
                  onClick={() => handleDelete(task)}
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
        title={editingTask ? 'Edit Task' : 'Add Task'}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField
          label="Task Name"
          value={name}
          onChange={setName}
          placeholder="e.g. Submit monthly report"
        />

        <div data-presets>
          <button type="button" onClick={() => applyPreset(0)}>
            Now
          </button>
          <button type="button" onClick={() => applyPreset(2)}>
            +2 Hours
          </button>
          <button type="button" onClick={() => applyPreset(24, 9)}>
            Tomorrow 09:00
          </button>
        </div>

        <FormField
          label="Date (YYYY-MM-DD)"
          value={dateInput}
          onChange={setDateInput}
          type="date"
        />

        <FormField
          label="Time (HH:MM 24-hour)"
          value={timeInput}
          onChange={setTimeInput}
          type="time"
        />

        <label data-switch>
          <span>Checked (Completed)</span>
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
