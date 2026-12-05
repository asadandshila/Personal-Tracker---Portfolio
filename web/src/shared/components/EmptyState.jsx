import './EmptyState.scss';

export function EmptyState({ icon, title, subtitle }) {
  return (
    <div className="empty-state">
      {icon}
      <h4>{title}</h4>
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  );
}
