import { GraduationCap, MapPin, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FormField } from '../../../shared/components/FormField';
import { LoadingView } from '../../../shared/components/LoadingView';
import { useProfile } from '../hooks/useProfile';
import { DynamicFieldList } from './DynamicFieldList';
import './ProfileScreen.scss';

function createTempId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ProfileScreen() {
  const { profile, loading, saving, error, updateProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [validationError, setValidationError] = useState('');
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
      [sectionKey]: [...prev[sectionKey], { id: createTempId(prefix), label: '', text: '' }],
    }));
  }

  function removeDynamicField(sectionKey, index) {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((_, i) => i !== index),
    }));
  }

  function handleCancel() {
    setValidationError('');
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
    setValidationError('');
    if (!draft.name.trim()) {
      setValidationError('Name is required.');
      return;
    }

    const hasIncompleteAddress = draft.addresses.some(
      (item) => !item.label.trim() || !item.text.trim(),
    );
    if (hasIncompleteAddress) {
      setValidationError('Every Address entry must have both Label and Text.');
      return;
    }

    const hasIncompleteEdu = draft.education.some(
      (item) => !item.label.trim() || !item.text.trim(),
    );
    if (hasIncompleteEdu) {
      setValidationError('Every Educational Info entry must have both Label and Text.');
      return;
    }

    try {
      await updateProfile(draft);
      setIsEditing(false);
    } catch (err) {
      setValidationError(err.message || 'Could not update profile.');
    }
  }

  const initials = (draft.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="profile-screen">
      {error || validationError ? <aside>{validationError || error}</aside> : null}

      <article>
        <header>
          <span>{initials || 'U'}</span>
          <div>
            {isEditing ? (
              <>
                <button
                  type="button"
                  data-action="cancel"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="button" data-action="save" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <button type="button" data-action="edit" onClick={() => setIsEditing(true)}>
                <Pencil size={15} />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </header>

        {isEditing ? (
          <div data-form>
            <FormField
              label="Name"
              value={draft.name}
              onChange={(name) => setDraft((prev) => ({ ...prev, name }))}
              placeholder="Your full name"
            />
            <FormField
              label="Bio / Motto"
              value={draft.bio}
              onChange={(bio) => setDraft((prev) => ({ ...prev, bio }))}
              placeholder="Your bio or personal motto"
              multiline
            />
          </div>
        ) : (
          <div data-view>
            <h2>{profile?.name || 'Your Name'}</h2>
            <p>{profile?.bio || 'Add a bio or personal motto to introduce yourself.'}</p>
          </div>
        )}
      </article>

      <DynamicFieldList
        title="Address"
        icon={<MapPin size={18} />}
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
        icon={<GraduationCap size={18} />}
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
    </div>
  );
}
