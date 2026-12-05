import { Camera, GraduationCap, MapPin, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FormField } from '../../../shared/components/FormField';
import { LoadingView } from '../../../shared/components/LoadingView';
import { useAuth } from '../../auth/hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { DynamicFieldList } from './DynamicFieldList';
import './ProfileScreen.scss';

function createTempId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function readFileAsCompressedDataUrl(file, maxSide = 720) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileScreen() {
  const { isAuthenticated } = useAuth();
  const {
    profile,
    loading,
    saving,
    uploadingAvatar,
    error,
    updateProfile,
    uploadAvatar,
    removeAvatar,
  } = useProfile();
  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState({
    name: false,
    bio: false,
    addresses: false,
    education: false,
  });
  const [validationError, setValidationError] = useState('');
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
    setValidationError('');
    setEditing((prev) => ({ ...prev, [sectionKey]: true }));
  }

  function cancelSectionEdit(sectionKey) {
    setValidationError('');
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
      [sectionKey]: [...prev[sectionKey], { id: createTempId(prefix), label: '', text: '' }],
    }));
  }

  function removeDynamicField(sectionKey, index) {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((_, i) => i !== index),
    }));
  }

  async function saveSection(sectionKey) {
    setValidationError('');
    const effectiveName = (
      sectionKey === 'name' ? draft.name : profile?.name || draft.name
    ).trim();
    if (!effectiveName) {
      setValidationError('Please enter and save your Name first.');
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
        setValidationError('Every Address entry must have both Label and Text.');
        return;
      }
    }

    if (sectionKey === 'education') {
      const hasIncompleteEdu = draft.education.some(
        (item) => !item.label.trim() || !item.text.trim(),
      );
      if (hasIncompleteEdu) {
        setValidationError('Every Educational Info entry must have both Label and Text.');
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
      setValidationError(err.message || 'Could not update profile.');
    }
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setValidationError('');
    try {
      const dataUrl = await readFileAsCompressedDataUrl(file);
      await uploadAvatar(dataUrl);
    } catch (err) {
      setValidationError(err.message || 'Could not upload profile photo.');
    }
  }

  async function handleAvatarRemove() {
    if (!window.confirm('Remove profile picture?')) return;
    setValidationError('');
    try {
      await removeAvatar();
    } catch (err) {
      setValidationError(err.message || 'Could not remove profile photo.');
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
    <div className="profile-screen">
      {error || validationError ? <aside>{validationError || error}</aside> : null}

      <article>
        <section data-section="name">
          <header>
            <div data-identity>
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile?.name || 'Profile'}
                  data-avatar
                />
              ) : (
                <span data-avatar>{initials || 'U'}</span>
              )}
              <div>
                <small>Name</small>
                <h2>{profile?.name || 'Your Name'}</h2>
              </div>
            </div>
            {isAuthenticated && !editing.name ? (
              <button type="button" data-action="edit" onClick={() => startSectionEdit('name')}>
                <Pencil size={14} />
                <span>Edit</span>
              </button>
            ) : null}
          </header>

          {isAuthenticated ? (
            <div data-photo-controls>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleAvatarChange}
              />
              <button
                type="button"
                data-action="upload-photo"
                disabled={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={14} />
                <span>
                  {uploadingAvatar
                    ? 'Uploading...'
                    : profile?.avatarUrl
                      ? 'Change Photo'
                      : 'Upload Photo'}
                </span>
              </button>
              {profile?.avatarUrl ? (
                <button
                  type="button"
                  data-action="remove-photo"
                  disabled={uploadingAvatar}
                  onClick={handleAvatarRemove}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              ) : null}
            </div>
          ) : null}

          {editing.name ? (
            <div data-form>
              <FormField
                label="Name"
                value={draft.name}
                onChange={(name) => setDraft((prev) => ({ ...prev, name }))}
                placeholder="Your full name"
              />
              <footer>
                <button
                  type="button"
                  data-action="cancel"
                  onClick={() => cancelSectionEdit('name')}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  data-action="save"
                  onClick={() => saveSection('name')}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </footer>
            </div>
          ) : null}
        </section>

        <section data-section="motto">
          <header>
            <small>
              <Sparkles size={15} />
              <span>Motto</span>
            </small>
            {isAuthenticated && !editing.bio ? (
              <button type="button" data-action="edit" onClick={() => startSectionEdit('bio')}>
                <Pencil size={14} />
                <span>Edit</span>
              </button>
            ) : null}
          </header>

          {editing.bio ? (
            <div data-form>
              <FormField
                label="Motto"
                value={draft.bio}
                onChange={(bio) => setDraft((prev) => ({ ...prev, bio }))}
                placeholder="Your bio or personal motto"
                multiline
              />
              <footer>
                <button
                  type="button"
                  data-action="cancel"
                  onClick={() => cancelSectionEdit('bio')}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  data-action="save"
                  onClick={() => saveSection('bio')}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </footer>
            </div>
          ) : (
            <p>
              {profile?.bio ||
                (isAuthenticated
                  ? 'Add a bio or personal motto to introduce yourself.'
                  : 'No motto added yet.')}
            </p>
          )}
        </section>
      </article>

      <DynamicFieldList
        title="Address"
        icon={<MapPin size={18} />}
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
        icon={<GraduationCap size={18} />}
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
    </div>
  );
}
