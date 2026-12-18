export function Loader({ label = 'Preparing atelier...' }) {
  return (
    <div className="editorial-loader" role="status" aria-live="polite">
      <span className="editorial-loader-ring" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
