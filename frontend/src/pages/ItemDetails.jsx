import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { TypeBadge, StatusBadge } from '../components/Badge';
import useApi from '../hooks/useApi';
import { deleteItem, getItem, updateItem } from '../services/api';
import { formatDate, formatDateTime } from '../utils/format';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: item, setData: setItem, loading, error, reload } = useApi(() => getItem(id), [id]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(location.state?.message || '');
  const [actionError, setActionError] = useState('');

  async function toggleStatus() {
    const nextStatus = item.status === 'Active' ? 'Resolved' : 'Active';
    setBusy(true);
    setActionError('');
    setMessage('');
    try {
      setItem(await updateItem(item.id, { status: nextStatus }));
      setMessage(nextStatus === 'Resolved' ? 'Item marked as resolved.' : 'Item reopened as active.');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    setBusy(true);
    setActionError('');
    try {
      await deleteItem(item.id);
      navigate('/items', { state: { message: `"${item.name}" was deleted.` } });
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <Link to="/items" className="back-link">
        &larr; Back to all items
      </Link>

      {loading && <Spinner label="Loading item..." />}

      {error && (
        <Alert kind="error" onRetry={error.status === 404 ? undefined : reload}>
          {error.status === 404 ? 'This item does not exist (it may have been deleted).' : error.message}
        </Alert>
      )}

      {item && (
        <>
          {message && (
            <Alert kind="success" onClose={() => setMessage('')}>
              {message}
            </Alert>
          )}
          {actionError && <Alert kind="error">{actionError}</Alert>}

          <section className={`panel detail item-${item.type.toLowerCase()}`}>
            <div className="badge-row">
              <TypeBadge type={item.type} />
              <StatusBadge status={item.status} />
            </div>
            <h1 className="detail-title">{item.name}</h1>
            <p className="detail-desc">{item.description || 'No description provided.'}</p>

            <dl className="detail-grid">
              <div>
                <dt>{item.type === 'Lost' ? 'Lost at' : 'Found at'}</dt>
                <dd>{item.location}</dd>
              </div>
              <div>
                <dt>{item.type === 'Lost' ? 'Date lost' : 'Date found'}</dt>
                <dd>{formatDate(item.date)}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{item.contact_info}</dd>
              </div>
              <div>
                <dt>Reported on</dt>
                <dd>{formatDateTime(item.created_at)}</dd>
              </div>
            </dl>

            <div className="detail-actions">
              <button type="button" className="btn btn-primary" onClick={toggleStatus} disabled={busy}>
                {item.status === 'Active' ? 'Mark as Resolved' : 'Reopen Item'}
              </button>
              <button type="button" className="btn btn-danger-outline" onClick={handleDelete} disabled={busy}>
                Delete Item
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
