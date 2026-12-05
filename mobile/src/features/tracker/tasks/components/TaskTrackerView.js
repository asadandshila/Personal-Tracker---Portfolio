import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '../../../../shared/components/EmptyState';
import { FormField } from '../../../../shared/components/FormField';
import { FormModal } from '../../../../shared/components/FormModal';
import { LoadingView } from '../../../../shared/components/LoadingView';
import { colors } from '../../../../shell/theme';
import { useTasks } from '../hooks/useTasks';
import { styles } from './TaskTrackerView.styles';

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

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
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
    refresh,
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
    setModalVisible(true);
  }

  function openEditModal(task) {
    const parts = toLocalDateParts(task.dateTime);
    setEditingTask(task);
    setName(task.name);
    setDateInput(parts.dateStr);
    setTimeInput(parts.timeStr);
    setChecked(Boolean(task.checked));
    setModalVisible(true);
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Validation', 'Task name is required.');
      return;
    }

    const isoDateTime = buildIsoFromParts(dateInput, timeInput);
    if (!isoDateTime) {
      Alert.alert('Validation', 'Enter date as YYYY-MM-DD and time as HH:MM (24-hour).');
      return;
    }

    setSubmitting(true);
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
      Alert.alert('Error', err.message || 'Could not save task.');
    } finally {
      setSubmitting(false);
    }
  }

  function confirmDelete(task) {
    Alert.alert('Delete Task', `Delete "${task.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeTask(task.id);
          } catch (err) {
            Alert.alert('Error', err.message || 'Could not delete task.');
          }
        },
      },
    ]);
  }

  const remainingCount = tasks.filter((item) => !item.checked).length;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <View style={styles.topCard}>
          <View>
            <Text style={styles.topTitle}>Scheduled Tasks</Text>
            <Text style={styles.topSub}>
              {remainingCount} pending · {tasks.length} total
            </Text>
          </View>
          <Pressable style={styles.sortBtn} onPress={toggleSortOrder}>
            <Ionicons name="swap-vertical" size={14} color={colors.primary} />
            <Text style={styles.sortBtnText}>
              {sortOrder === 'asc' ? 'Earliest First' : 'Latest First'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.listHeading}>Date-Time Sorted List</Text>
          <Pressable style={styles.addBtn} onPress={openCreateModal}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Task</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {tasks.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No tasks scheduled"
            subtitle="Tap Add Task to create a date-time sorted task."
          />
        ) : (
          tasks.map((task) => (
            <View key={task.id} style={styles.rowCard}>
              <Pressable
                style={styles.checkArea}
                onPress={() =>
                  toggleTask(task).catch((err) => Alert.alert('Error', err.message))
                }
              >
                <Ionicons
                  name={task.checked ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={task.checked ? colors.success : colors.textMuted}
                />
                <View style={styles.rowBody}>
                  <Text style={[styles.taskName, task.checked && styles.taskChecked]}>
                    {task.name}
                  </Text>
                  <View style={styles.metaRow}>
                    <Ionicons name="calendar-outline" size={13} color={colors.primary} />
                    <Text style={styles.dateText}>{formatDisplayDateTime(task.dateTime)}</Text>
                  </View>
                </View>
              </Pressable>

              <View style={styles.rowActions}>
                <Pressable onPress={() => openEditModal(task)} hitSlop={8}>
                  <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
                </Pressable>
                <Pressable onPress={() => confirmDelete(task)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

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
          onChangeText={setName}
          placeholder="e.g. Submit monthly report"
        />

        <View style={styles.presetRow}>
          <Pressable style={styles.presetChip} onPress={() => applyPreset(0)}>
            <Text style={styles.presetText}>Now</Text>
          </Pressable>
          <Pressable style={styles.presetChip} onPress={() => applyPreset(2)}>
            <Text style={styles.presetText}>+2 Hours</Text>
          </Pressable>
          <Pressable style={styles.presetChip} onPress={() => applyPreset(24, 9)}>
            <Text style={styles.presetText}>Tomorrow 09:00</Text>
          </Pressable>
        </View>

        <FormField
          label="Date (YYYY-MM-DD)"
          value={dateInput}
          onChangeText={setDateInput}
          placeholder="2026-12-05"
          keyboardType="numbers-and-punctuation"
        />

        <FormField
          label="Time (HH:MM 24-hour)"
          value={timeInput}
          onChangeText={setTimeInput}
          placeholder="14:30"
          keyboardType="numbers-and-punctuation"
        />

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Checked (Completed)</Text>
          <Switch value={checked} onValueChange={setChecked} />
        </View>
      </FormModal>
    </View>
  );
}
