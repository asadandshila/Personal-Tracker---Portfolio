import { useState } from 'react';
import { View } from 'react-native';
import { FinanceTrackerView } from '../finance/components/FinanceTrackerView';
import { HabitTrackerView } from '../habits/components/HabitTrackerView';
import { TaskTrackerView } from '../tasks/components/TaskTrackerView';
import { TrackerMenu } from './TrackerMenu';
import { styles } from './TrackerScreen.styles';

export function TrackerScreen() {
  const [activeTab, setActiveTab] = useState('habit');

  function renderSelectedTracker() {
    switch (activeTab) {
      case 'finance':
        return <FinanceTrackerView />;
      case 'tasks':
        return <TaskTrackerView />;
      case 'habit':
      default:
        return <HabitTrackerView />;
    }
  }

  return (
    <View style={styles.container}>
      <TrackerMenu activeTab={activeTab} onSelectTab={setActiveTab} />
      <View style={styles.content}>{renderSelectedTracker()}</View>
    </View>
  );
}
