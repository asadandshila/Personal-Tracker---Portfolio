import { useState } from 'react';
import { FinanceTrackerView } from '../finance/components/FinanceTrackerView';
import { HabitTrackerView } from '../habits/components/HabitTrackerView';
import { TaskTrackerView } from '../tasks/components/TaskTrackerView';
import { TrackerMenu } from './TrackerMenu';
import './TrackerScreen.scss';

export function TrackerScreen({ activeTab: controlledTab, onSelectTab }) {
  const [localTab, setLocalTab] = useState('habit');
  const activeTab = controlledTab ?? localTab;

  function handleSelectTab(nextTab) {
    if (onSelectTab) {
      onSelectTab(nextTab);
    } else {
      setLocalTab(nextTab);
    }
  }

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
      <TrackerMenu activeTab={activeTab} onSelectTab={handleSelectTab} />
      {renderSelectedTracker()}
    </div>
  );
}
