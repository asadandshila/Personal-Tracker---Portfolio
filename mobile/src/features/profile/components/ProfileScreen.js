import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { FormField } from '../../../shared/components/FormField';
import { LoadingView } from '../../../shared/components/LoadingView';
import { colors } from '../../../shell/theme';
import { useAuth } from '../../auth/hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { DynamicFieldList } from './DynamicFieldList';
import { styles } from './ProfileScreen.styles';

function createTempId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ProfileScreen() {
  const { isAuthenticated } = useAuth();
  const {
    profile,
    loading,
    saving,
    uploadingAvatar,
    error,
    refresh,
    updateProfile,
    uploadAvatar,
    removeAvatar,
  } = useProfile();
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
    if (!isAuthenticated) {
      setEditing({ name: false, bio: false, addresses: false, education: false });
    }
  }, [isAuthenticated]);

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
    if (!isAuthenticated) return;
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

  async function handlePickAvatar() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Needed', 'Please allow photo library access to upload a picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.75,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];
    if (!asset.base64) {
      Alert.alert('Error', 'Could not read image data from selected photo.');
      return;
    }

    const mimeType = asset.mimeType || 'image/jpeg';
    try {
      await uploadAvatar(`data:${mimeType};base64,${asset.base64}`);
    } catch (err) {
      Alert.alert('Upload Failed', err.message || 'Could not upload profile photo.');
    }
  }

  function handleRemoveAvatar() {
    Alert.alert('Remove Photo', 'Remove your profile picture?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          removeAvatar().catch((err) =>
            Alert.alert('Error', err.message || 'Could not remove profile photo.'),
          );
        },
      },
    ]);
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
              {profile?.avatarUrl ? (
                <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials || 'U'}</Text>
                </View>
              )}
              <View style={styles.nameBlock}>
                <Text style={styles.fieldCaption}>Name</Text>
                <Text style={styles.name}>{profile?.name || 'Your Name'}</Text>
              </View>
            </View>
            {isAuthenticated && !editing.name ? (
              <Pressable style={styles.editBtn} onPress={() => startSectionEdit('name')}>
                <Ionicons name="create-outline" size={15} color={colors.primary} />
                <Text style={styles.editBtnText}>Edit</Text>
              </Pressable>
            ) : null}
          </View>

          {isAuthenticated ? (
            <View style={styles.photoActionsRow}>
              <Pressable
                style={[styles.photoBtn, uploadingAvatar && styles.disabledBtn]}
                onPress={handlePickAvatar}
                disabled={uploadingAvatar}
              >
                <Ionicons name="camera-outline" size={15} color={colors.textPrimary} />
                <Text style={styles.photoBtnText}>
                  {uploadingAvatar
                    ? 'Uploading...'
                    : profile?.avatarUrl
                      ? 'Change Photo'
                      : 'Upload Photo'}
                </Text>
              </Pressable>
              {profile?.avatarUrl ? (
                <Pressable
                  style={[styles.removePhotoBtn, uploadingAvatar && styles.disabledBtn]}
                  onPress={handleRemoveAvatar}
                  disabled={uploadingAvatar}
                >
                  <Ionicons name="trash-outline" size={15} color={colors.danger} />
                  <Text style={styles.removePhotoText}>Remove</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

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
            {isAuthenticated && !editing.bio ? (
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
              {profile?.bio ||
                (isAuthenticated
                  ? 'Add a bio or personal motto to introduce yourself.'
                  : 'No motto added yet.')}
            </Text>
          )}
        </View>
      </View>

      <DynamicFieldList
        title="Address"
        icon="location-outline"
        items={draft.addresses}
        canEdit={isAuthenticated}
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
        canEdit={isAuthenticated}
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
