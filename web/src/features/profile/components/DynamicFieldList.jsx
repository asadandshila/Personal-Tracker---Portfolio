import { Plus, Trash2 } from 'lucide-react';
import './DynamicFieldList.scss';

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
    <section className="dynamic-field-list">
      <header>
        <h3>
          {icon}
          <span>{title}</span>
        </h3>
        {isEditing ? (
          <button type="button" onClick={onAddItem}>
            <Plus size={15} />
            <span>Add Field</span>
          </button>
        ) : null}
      </header>

      {items.length === 0 ? (
        <p>No entries yet.</p>
      ) : (
        <ul>
          {items.map((item, index) =>
            isEditing ? (
              <li key={item.id || String(index)} data-mode="edit">
                <div>
                  <span>Entry {index + 1}</span>
                  <button
                    type="button"
                    aria-label="Remove entry"
                    onClick={() => onRemoveItem(index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <input
                  value={item.label}
                  onChange={(e) => onChangeItem(index, 'label', e.target.value)}
                  placeholder={labelPlaceholder}
                />
                <textarea
                  value={item.text}
                  onChange={(e) => onChangeItem(index, 'text', e.target.value)}
                  placeholder={textPlaceholder}
                />
              </li>
            ) : (
              <li key={item.id || String(index)} data-mode="view">
                <span>{item.label}</span>
                <p>{item.text}</p>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  );
}
