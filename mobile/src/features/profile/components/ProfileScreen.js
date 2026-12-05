import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { FormField } from '../../../shared/components/FormField';
import { LoadingView } from '../../../shared/components/LoadingView';
import { colors } from '../../../shell/theme';
import { useProfile } from '../hooks/useProfile';
import { DynamicFieldList } from './DynamicFieldList';
import { styles } from './ProfileScreen.styles';

function createTempId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ProfileScreen() {
  const { profile, loading, saving, error, refresh, updateProfile } = useProfile();
  const [editing, setEditing] = useState({
    name: false,
    bio: false,
    addresses: false,
    education: false,
  });
  const [draft, setDraft] = useState({
    name: '',
    bio: '',
    addresses: [],
    education: [],
  });

  useEffect(() => {
    if (!profile) return;
    setDraft((prev) => ({
      name: editing.name ? prev.name : profile.name || '',
      bio: editing.bio ? prev.bio : profile.bio || '',
      addresses: editing.addresses
        ? prev.addresses
        : (profile.addresses || []).map((item) => ({ ...item })),
      education: editing.education
        ? prev.education
        : (profile.education || []).map((item) => ({ ...item })),
    }));
  }, [profile, editing.name, editing.bio, editing.addresses, editing.education]);

  if (loading && !profile) {
    return <LoadingView message="Loading profile..." />;
  }

  function startSectionEdit(sectionKey) {
    setEditing((prev) => ({ ...prev, [sectionKey]: true }));
  }

  function cancelSectionEdit(sectionKey) {
    if (profile) {
      setDraft((prev) => ({
        ...prev,
        [sectionKey]:
          sectionKey === 'addresses' || sectionKey === 'education'
            ? (profile[sectionKey] || []).map((item) => ({ ...item }))
            : profile[sectionKey] || '',
      }));
    }
    setEditing((prev) => ({ ...prev, [sectionKey]: false }));
  }

  function updateDynamicField(sectionKey, index, field, value) {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  }

  function addDynamicField(sectionKey, prefix) {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: [
        ...prev[sectionKey],
        { id: createTempId(prefix), label: '', text: '' },
      ],
    }));
  }

  function removeDynamicField(sectionKey, index) {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((_, i) => i !== index),
    }));
  }

  async function saveSection(sectionKey) {
    const effectiveName = (
      sectionKey === 'name' ? draft.name : profile?.name || draft.name
    ).trim();
    if (!effectiveName) {
      Alert.alert('Validation', 'Please enter and save your Name first.');
      if (sectionKey !== 'name') {
        startSectionEdit('name');
      }
      return;
    }

    if (sectionKey === 'addresses') {
      const hasIncompleteAddress = draft.addresses.some(
        (item) => !item.label.trim() || !item.text.trim(),
      );
      if (hasIncompleteAddress) {
        Alert.alert('Validation', 'Every Address entry must have both Label and Text.');
        return;
      }
    }

    if (sectionKey === 'education') {
      const hasIncompleteEdu = draft.education.some(
        (item) => !item.label.trim() || !item.text.trim(),
      );
      if (hasIncompleteEdu) {
        Alert.alert('Validation', 'Every Educational Info entry must have both Label and Text.');
        return;
      }
    }

    const payload = {
      name: effectiveName,
      bio: sectionKey === 'bio' ? draft.bio : profile?.bio || '',
      addresses:
        sectionKey === 'addresses'
          ? draft.addresses
          : (profile?.addresses || []).map((item) => ({ ...item })),
      education:
        sectionKey === 'education'
          ? draft.education
          : (profile?.education || []).map((item) => ({ ...item })),
    };

    try {
      await updateProfile(payload);
      setEditing((prev) => ({ ...prev, [sectionKey]: false }));
    } catch (err) {
      Alert.alert('Save Failed', err.message || 'Could not update profile.');
    }
  }

  const displayName = editing.name ? draft.name : profile?.name || '';
  const initials = (displayName || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.heroCard}>
        <View style={styles.nameSection}>
          <View style={styles.heroTopRow}>
            <View style={styles.identityRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials || 'U'}</Text>
              </View>
              <View style={styles.nameBlock}>
                <Text style={styles.fieldCaption}>Name</Text>
                <Text style={styles.name}>{profile?.name || 'Your Name'}</Text>
              </View>
            </View>
            {!editing.name ? (
              <Pressable style={styles.editBtn} onPress={() => startSectionEdit('name')}>
                <Ionicons name="create-outline" size={15} color={colors.primary} />
                <Text style={styles.editBtnText}>Edit</Text>
              </Pressable>
            ) : null}
          </View>

          {editing.name ? (
            <View style={styles.inlineEditForm}>
              <FormField
                label="Name"
                value={draft.name}
                onChangeText={(name) => setDraft((prev) => ({ ...prev, name }))}
                placeholder="Your full name"
              />
              <View style={styles.inlineActions}>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => cancelSectionEdit('name')}
                  disabled={saving}
                >
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => saveSection('name')}
                  disabled={saving}
                >
                  <Text style={styles.primaryBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.mottoSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.mottoTitleRow}>
              <Ionicons name="sparkles-outline" size={16} color={colors.primary} />
              <Text style={styles.fieldCaption}>Motto</Text>
            </View>
            {!editing.bio ? (
              <Pressable style={styles.editBtn} onPress={() => startSectionEdit('bio')}>
                <Ionicons name="create-outline" size={15} color={colors.primary} />
                <Text style={styles.editBtnText}>Edit</Text>
              </Pressable>
            ) : null}
          </View>

          {editing.bio ? (
            <View style={styles.inlineEditForm}>
              <FormField
                label="Motto"
                value={draft.bio}
                onChangeText={(bio) => setDraft((prev) => ({ ...prev, bio }))}
                placeholder="Your bio or personal motto"
                multiline
              />
              <View style={styles.inlineActions}>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() => cancelSectionEdit('bio')}
                  disabled={saving}
                >
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => saveSection('bio')}
                  disabled={saving}
                >
                  <Text style={styles.primaryBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Text style={styles.bio}>
              {profile?.bio || 'Add a bio or personal motto to introduce yourself.'}
            </Text>
          )}
        </View>
      </View>

      <DynamicFieldList
        title="Address"
        icon="location-outline"
        items={draft.addresses}
        isEditing={editing.addresses}
        saving={saving}
        labelPlaceholder="Label (e.g. Home, Present, Office)"
        textPlaceholder="Address details"
        onStartEdit={() => startSectionEdit('addresses')}
        onCancelEdit={() => cancelSectionEdit('addresses')}
        onSaveEdit={() => saveSection('addresses')}
        onAddItem={() => addDynamicField('addresses', 'addr')}
        onChangeItem={(index, field, value) =>
          updateDynamicField('addresses', index, field, value)
        }
        onRemoveItem={(index) => removeDynamicField('addresses', index)}
      />

      <DynamicFieldList
        title="Educational Info"
        icon="school-outline"
        items={draft.education}
        isEditing={editing.education}
        saving={saving}
        labelPlaceholder="Label (e.g. Degree, Institution)"
        textPlaceholder="Institution, major, year or details"
        onStartEdit={() => startSectionEdit('education')}
        onCancelEdit={() => cancelSectionEdit('education')}
        onSaveEdit={() => saveSection('education')}
        onAddItem={() => addDynamicField('education', 'edu')}
        onChangeItem={(index, field, value) =>
          updateDynamicField('education', index, field, value)
        }
        onRemoveItem={(index) => removeDynamicField('education', index)}
      />
    </ScrollView>
  );
}
