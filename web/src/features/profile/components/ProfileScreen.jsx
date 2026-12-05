import { GraduationCap, MapPin, Pencil, Sparkles } from 'lucide-react';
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
              <span data-avatar>{initials || 'U'}</span>
              <div>
                <small>Name</small>
                <h2>{profile?.name || 'Your Name'}</h2>
              </div>
            </div>
            {!editing.name ? (
              <button type="button" data-action="edit" onClick={() => startSectionEdit('name')}>
                <Pencil size={14} />
                <span>Edit</span>
              </button>
            ) : null}
          </header>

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
            {!editing.bio ? (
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
            <p>{profile?.bio || 'Add a bio or personal motto to introduce yourself.'}</p>
          )}
        </section>
      </article>

      <DynamicFieldList
        title="Address"
        icon={<MapPin size={18} />}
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
        icon={<GraduationCap size={18} />}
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
    </div>
  );
}
