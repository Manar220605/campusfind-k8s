import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import { TypeBadge, StatusBadge } from '../components/Badge';
import useApi from '../hooks/useApi';
import { getItems } from '../services/api';
import { formatDate } from '../utils/format';

export default function Dashboard() {
  const { data: items, loading, error, reload } = useApi(() => getItems(), []);

  const count = (predicate) => items.filter(predicate).length;
  // The API returns items newest first, so the first five are the most recent.
  const recent = items ? items.slice(0, 5) : [];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Overview of lost and found items on campus.</p>
        </div>
        <div className="header-actions">
          <Link to="/report?type=Lost" className="btn btn-danger">
            Report Lost Item
          </Link>
          <Link to="/report?type=Found" className="btn btn-success">
            Report Found Item
          </Link>
        </div>
      </div>

      {loading && <Spinner label="Loading dashboard..." />}
      {error && (
        <Alert kind="error" onRetry={reload}>
          {error.message}
        </Alert>
      )}

      {items && (
        <>
          <section className="stat-grid" aria-label="Statistics">
            <StatCard label="Total Items" value={items.length} tone="total" />
            <StatCard label="Lost Items" value={count((i) => i.type === 'Lost')} tone="lost" />
            <StatCard label="Found Items" value={count((i) => i.type === 'Found')} tone="found" />
            <StatCard label="Resolved Items" value={count((i) => i.status === 'Resolved')} tone="resolved" />
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Recently Reported</h2>
              <Link to="/items" className="link">
                View all items &rarr;
              </Link>
            </div>

            {recent.length === 0 ? (
              <p className="empty-text">
                No items have been reported yet. <Link to="/report">Report the first one.</Link>
              </p>
            ) : (
              <ul className="recent-list">
                {recent.map((item) => (
                  <li key={item.id} className="recent-row">
                    <div className="recent-main">
                      <Link to={`/items/${item.id}`} className="recent-name">
                        {item.name}
                      </Link>
                      <span className="recent-meta">
                        {item.location} &middot; {formatDate(item.date)}
                      </span>
                    </div>
                    <div className="badge-row">
                      <TypeBadge type={item.type} />
                      <StatusBadge status={item.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
