import './LoadingView.scss';

export function LoadingView({ message = 'Loading...' }) {
  return (
    <div className="loading-view" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}
