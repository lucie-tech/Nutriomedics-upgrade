import { useApiStatus } from '../context/ApiStatusContext';

export function OfflineBanner() {
  const { status, isOffline, retry } = useApiStatus();

  if (!isOffline) return null;

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      <div className="container offline-inner">
        <span>
          <strong>Offline mode:</strong> Live updates are temporarily unavailable.
          Showing saved content — actions that need the server are paused.
        </span>
        <button
          type="button"
          className="retry-btn"
          onClick={() => void retry()}
          disabled={status === 'checking'}
        >
          {status === 'checking' ? 'Checking...' : 'Retry'}
        </button>
      </div>
    </div>
  );
}
