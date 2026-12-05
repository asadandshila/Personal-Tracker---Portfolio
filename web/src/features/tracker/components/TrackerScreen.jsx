import { useState } from 'react';
import { FinanceTrackerView } from '../finance/components/FinanceTrackerView';
import { HabitTrackerView } from '../habits/components/HabitTrackerView';
import { TaskTrackerView } from '../tasks/components/TaskTrackerView';
import { TrackerMenu } from './TrackerMenu';
import './TrackerScreen.scss';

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
    <div className="tracker-screen">
      <TrackerMenu activeTab={activeTab} onSelectTab={setActiveTab} />
      {renderSelectedTracker()}
    </div>
  );
}
