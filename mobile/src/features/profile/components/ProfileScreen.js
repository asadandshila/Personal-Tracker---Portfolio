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
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: '',
    bio: '',
    addresses: [],
    education: [],
  });

  useEffect(() => {
    if (profile) {
      setDraft({
        name: profile.name || '',
        bio: profile.bio || '',
        addresses: (profile.addresses || []).map((item) => ({ ...item })),
        education: (profile.education || []).map((item) => ({ ...item })),
      });
    }
  }, [profile]);

  if (loading && !profile) {
    return <LoadingView message="Loading profile..." />;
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

  function handleCancel() {
    if (profile) {
      setDraft({
        name: profile.name || '',
        bio: profile.bio || '',
        addresses: (profile.addresses || []).map((item) => ({ ...item })),
        education: (profile.education || []).map((item) => ({ ...item })),
      });
    }
    setIsEditing(false);
  }

  async function handleSave() {
    if (!draft.name.trim()) {
      Alert.alert('Validation', 'Name is required.');
      return;
    }

    const hasIncompleteAddress = draft.addresses.some(
      (item) => !item.label.trim() || !item.text.trim(),
    );
    if (hasIncompleteAddress) {
      Alert.alert('Validation', 'Every Address entry must have both Label and Text.');
      return;
    }

    const hasIncompleteEdu = draft.education.some(
      (item) => !item.label.trim() || !item.text.trim(),
    );
    if (hasIncompleteEdu) {
      Alert.alert('Validation', 'Every Educational Info entry must have both Label and Text.');
      return;
    }

    try {
      await updateProfile(draft);
      setIsEditing(false);
    } catch (err) {
      Alert.alert('Save Failed', err.message || 'Could not update profile.');
    }
  }

  const initials = (draft.name || 'U')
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
        <View style={styles.heroTopRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || 'U'}</Text>
          </View>
          <View style={styles.heroActions}>
            {isEditing ? (
              <>
                <Pressable style={styles.secondaryBtn} onPress={handleCancel} disabled={saving}>
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.primaryBtn} onPress={handleSave} disabled={saving}>
                  <Text style={styles.primaryBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
                </Pressable>
              </>
            ) : (
              <Pressable style={styles.editBtn} onPress={() => setIsEditing(true)}>
                <Ionicons name="create-outline" size={16} color={colors.primary} />
                <Text style={styles.editBtnText}>Edit Profile</Text>
              </Pressable>
            )}
          </View>
        </View>

        {isEditing ? (
          <View style={styles.heroEditForm}>
            <FormField
              label="Name"
              value={draft.name}
              onChangeText={(name) => setDraft((prev) => ({ ...prev, name }))}
              placeholder="Your full name"
            />
            <FormField
              label="Bio / Motto"
              value={draft.bio}
              onChangeText={(bio) => setDraft((prev) => ({ ...prev, bio }))}
              placeholder="Your bio or personal motto"
              multiline
            />
          </View>
        ) : (
          <View style={styles.heroInfo}>
            <Text style={styles.name}>{profile?.name || 'Your Name'}</Text>
            <Text style={styles.bio}>
              {profile?.bio || 'Add a bio or personal motto to introduce yourself.'}
            </Text>
          </View>
        )}
      </View>

      <DynamicFieldList
        title="Address"
        icon="location-outline"
        items={draft.addresses}
        isEditing={isEditing}
        labelPlaceholder="Label (e.g. Home, Present, Office)"
        textPlaceholder="Address details"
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
        isEditing={isEditing}
        labelPlaceholder="Label (e.g. Degree, Institution)"
        textPlaceholder="Institution, major, year or details"
        onAddItem={() => addDynamicField('education', 'edu')}
        onChangeItem={(index, field, value) =>
          updateDynamicField('education', index, field, value)
        }
        onRemoveItem={(index) => removeDynamicField('education', index)}
      />
    </ScrollView>
  );
}
