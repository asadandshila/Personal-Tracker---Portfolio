import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors } from '../../shell/theme';
import { styles } from './EmptyState.styles';

export function EmptyState({ icon = 'document-text-outline', title, subtitle }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={36} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}
