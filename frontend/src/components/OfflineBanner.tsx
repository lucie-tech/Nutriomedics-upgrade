import { useApiStatus } from '../context/ApiStatusContext';

export function OfflineBanner() {
  const { isOffline } = useApiStatus();

  if (!isOffline) return null;

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      <div className="container offline-inner">
        <span>
          <span className="offline-dot" aria-hidden="true" />
          <strong>Offline mode:</strong> Showing saved content. Reconnecting automatically...
        </span>
      </div>
    </div>
  );
}
