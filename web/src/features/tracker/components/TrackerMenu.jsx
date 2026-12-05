import './TrackerMenu.scss';

const MENU_ITEMS = [
  { key: 'habit', label: 'Habit' },
  { key: 'finance', label: 'Finance' },
  { key: 'tasks', label: 'Tasks' },
];

export function TrackerMenu({ activeTab, onSelectTab }) {
  return (
    <nav className="tracker-menu" aria-label="Tracker sections">
      <div>
        {MENU_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            data-active={activeTab === item.key}
            onClick={() => onSelectTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
