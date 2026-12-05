import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colors } from '../../../shell/theme';
import { styles } from './DynamicFieldList.styles';

export function DynamicFieldList({
  title,
  icon,
  items,
  isEditing,
  labelPlaceholder = 'Label (e.g. Home)',
  textPlaceholder = 'Details',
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
        {isEditing ? (
          <Pressable style={styles.addBtn} onPress={onAddItem}>
            <Ionicons name="add" size={16} color={colors.primary} />
            <Text style={styles.addBtnText}>Add Field</Text>
          </Pressable>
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
    </View>
  );
}
