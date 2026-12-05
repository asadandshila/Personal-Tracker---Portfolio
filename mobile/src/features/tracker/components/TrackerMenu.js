import { Pressable, Text, View } from 'react-native';
import { styles } from './TrackerMenu.styles';

const MENU_ITEMS = [
  { key: 'habit', label: 'Habit' },
  { key: 'finance', label: 'Finance' },
  { key: 'tasks', label: 'Tasks' },
];

export function TrackerMenu({ activeTab, onSelectTab }) {
  return (
    <View style={styles.container}>
      <View style={styles.menuBar}>
        {MENU_ITEMS.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <Pressable
              key={item.key}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
              onPress={() => onSelectTab(item.key)}
            >
              <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
