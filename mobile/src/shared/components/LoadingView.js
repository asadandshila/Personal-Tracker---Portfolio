import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../../shell/theme';
import { styles } from './LoadingView.styles';

export function LoadingView({ message = 'Loading...' }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}
