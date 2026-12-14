import { useEffect, useState } from 'react';
import { getInfo } from '../services/api';

// Frontend version is baked in at build time: docker build --build-arg APP_VERSION=2.0
const FRONTEND_VERSION = import.meta.env.VITE_APP_VERSION || 'dev';

// Small status bar that shows where the app is running. It refreshes every
// 5 seconds, so with several backend replicas the Pod name changes, and during
// a rolling update the version changes without reloading the page.
export default function DeployInfo() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    let active = true;
    const load = () =>
      getInfo()
        .then((data) => active && setInfo(data))
        .catch(() => active && setInfo(null));
    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="deploy-info" role="status">
      {info?.message && <strong className="deploy-message">{info.message}</strong>}
      <span>Frontend v{FRONTEND_VERSION}</span>
      <span>API v{info ? info.version : '?'}</span>
      <span>Env: {info ? info.environment : '?'}</span>
      <span>
        Served by pod: <code>{info ? info.pod : 'API unreachable'}</code>
      </span>
    </div>
  );
}
