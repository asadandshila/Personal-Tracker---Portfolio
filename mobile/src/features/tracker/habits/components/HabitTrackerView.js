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
import { useHabits } from '../hooks/useHabits';
import { styles } from './HabitTrackerView.styles';

export function HabitTrackerView() {
  const {
    habits,
    loading,
    error,
    refresh,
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
    setModalVisible(true);
  }

  function openEditModal(habit) {
    setEditingHabit(habit);
    setTaskName(habit.taskName);
    setTime(habit.time);
    setChecked(Boolean(habit.checked));
    setModalVisible(true);
  }

  async function handleSave() {
    if (!taskName.trim() || !time.trim()) {
      Alert.alert('Validation', 'Task Name and Time are required.');
      return;
    }

    setSubmitting(true);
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
      Alert.alert('Error', err.message || 'Could not save habit.');
    } finally {
      setSubmitting(false);
    }
  }

  function confirmDelete(habit) {
    Alert.alert('Delete Habit', `Remove "${habit.taskName}" from daily routine?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeHabit(habit.id);
          } catch (err) {
            Alert.alert('Error', err.message || 'Could not delete habit.');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryTitle}>Daily Routine Check-in</Text>
              <Text style={styles.summarySub}>
                {completedCount} of {totalCount} completed today ({progressPercent}%)
              </Text>
            </View>
            <Pressable
              style={styles.resetBtn}
              onPress={() => resetAllToday().catch((err) => Alert.alert('Error', err.message))}
            >
              <Ionicons name="refresh" size={14} color={colors.primary} />
              <Text style={styles.resetBtnText}>Reset Day</Text>
            </Pressable>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.listHeading}>Daily Tasks</Text>
          <Pressable style={styles.addBtn} onPress={openCreateModal}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Habit</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {habits.length === 0 ? (
          <EmptyState
            icon="sunny-outline"
            title="No daily habits yet"
            subtitle="Tap Add Habit to build your regular daily check-in list."
          />
        ) : (
          habits.map((habit) => (
            <View key={habit.id} style={styles.rowCard}>
              <Pressable
                style={styles.checkArea}
                onPress={() =>
                  toggleHabit(habit).catch((err) => Alert.alert('Error', err.message))
                }
              >
                <Ionicons
                  name={habit.checked ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={habit.checked ? colors.success : colors.textMuted}
                />
                <View style={styles.rowBody}>
                  <Text style={[styles.taskName, habit.checked && styles.taskChecked]}>
                    {habit.taskName}
                  </Text>
                  <View style={styles.metaRow}>
                    <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                    <Text style={styles.timeText}>{habit.time}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        habit.checked ? styles.statusDone : styles.statusPending,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          habit.checked ? styles.statusDoneText : styles.statusPendingText,
                        ]}
                      >
                        {habit.checked ? 'Checked' : 'Unchecked'}
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>

              <View style={styles.rowActions}>
                <Pressable onPress={() => openEditModal(habit)} hitSlop={8}>
                  <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
                </Pressable>
                <Pressable onPress={() => confirmDelete(habit)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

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
          onChangeText={setTaskName}
          placeholder="e.g. Morning Walk"
        />
        <FormField
          label="Time"
          value={time}
          onChangeText={setTime}
          placeholder="e.g. 07:30 or 07:30 AM"
        />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Checked for today</Text>
          <Switch value={checked} onValueChange={setChecked} />
        </View>
      </FormModal>
    </View>
  );
}
