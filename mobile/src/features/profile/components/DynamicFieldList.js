import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colors } from '../../../shell/theme';
import { styles } from './DynamicFieldList.styles';

export function DynamicFieldList({
  title,
  icon,
  items,
  canEdit = true,
  isEditing,
  saving = false,
  labelPlaceholder = 'Label (e.g. Home)',
  textPlaceholder = 'Details',
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onAddItem,
  onChangeItem,
  onRemoveItem,
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <Ionicons name={icon} size={18} color={colors.primary} />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        {canEdit ? (
          isEditing ? (
            <Pressable style={styles.addBtn} onPress={onAddItem} disabled={saving}>
              <Ionicons name="add" size={16} color={colors.primary} />
              <Text style={styles.addBtnText}>Add Field</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.editBtn} onPress={onStartEdit}>
              <Ionicons name="create-outline" size={15} color={colors.primary} />
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          )
        ) : null}
      </View>

      {items.length === 0 ? (
        <Text style={styles.emptyText}>No entries yet.</Text>
      ) : (
        <View style={styles.list}>
          {items.map((item, index) =>
            isEditing ? (
              <View key={item.id || String(index)} style={styles.editItemCard}>
                <View style={styles.editItemHeader}>
                  <Text style={styles.entryBadge}>Entry {index + 1}</Text>
                  <Pressable onPress={() => onRemoveItem(index)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </Pressable>
                </View>
                <TextInput
                  style={styles.input}
                  value={item.label}
                  onChangeText={(value) => onChangeItem(index, 'label', value)}
                  placeholder={labelPlaceholder}
                  placeholderTextColor={colors.textMuted}
                />
                <TextInput
                  style={[styles.input, styles.multiline]}
                  value={item.text}
                  onChangeText={(value) => onChangeItem(index, 'text', value)}
                  placeholder={textPlaceholder}
                  placeholderTextColor={colors.textMuted}
                  multiline
                />
              </View>
            ) : (
              <View key={item.id || String(index)} style={styles.viewItemRow}>
                <Text style={styles.itemLabel}>{item.label}</Text>
                <Text style={styles.itemText}>{item.text}</Text>
              </View>
            ),
          )}
        </View>
      )}

      {isEditing ? (
        <View style={styles.footerActions}>
          <Pressable style={styles.secondaryBtn} onPress={onCancelEdit} disabled={saving}>
            <Text style={styles.secondaryBtnText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.primaryBtn} onPress={onSaveEdit} disabled={saving}>
            <Text style={styles.primaryBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
