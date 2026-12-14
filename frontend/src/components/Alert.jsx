// kind: "success" | "error" | "info"
export default function Alert({ kind = 'info', children, onRetry, onClose }) {
  return (
    <div className={`alert alert-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <span className="alert-text">{children}</span>
      {onRetry && (
        <button type="button" className="btn btn-small btn-outline" onClick={onRetry}>
          Try again
        </button>
      )}
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss message">
          &times;
        </button>
      )}
    </div>
  );
}
