import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alert from '../components/Alert';
import Icon from '../components/Icon';
import ItemCard from '../components/ItemCard';
import Spinner from '../components/Spinner';
import useApi from '../hooks/useApi';
import { getItems } from '../services/api';

export default function Items() {
  const location = useLocation();
  const [flash, setFlash] = useState(location.state?.message || '');

  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState(''); // debounced copy that triggers the request
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');

  // Wait until the user stops typing before asking the API.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  const { data: items, loading, error, reload } = useApi(
    () => getItems({ type, status, search }),
    [type, status, search]
  );

  const hasFilters = searchText || type || status;
  const clearFilters = () => {
    setSearchText('');
    setSearch('');
    setType('');
    setStatus('');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>All Items</h1>
          <p className="page-subtitle">Browse everything that has been reported lost or found.</p>
        </div>
        <Link to="/report" className="btn btn-primary">
          + Report an Item
        </Link>
      </div>

      {flash && (
        <Alert kind="success" onClose={() => setFlash('')}>
          {flash}
        </Alert>
      )}

      <form className="filter-bar" onSubmit={(e) => e.preventDefault()} role="search">
        <div className="search-field">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by item name..."
            aria-label="Search by item name"
          />
        </div>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
          <option value="">All types</option>
          <option value="Lost">Lost</option>
          <option value="Found">Found</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Resolved">Resolved</option>
        </select>
        {hasFilters && (
          <button type="button" className="btn btn-outline" onClick={clearFilters}>
            Clear
          </button>
        )}
      </form>

      {error && (
        <Alert kind="error" onRetry={reload}>
          {error.message}
        </Alert>
      )}

      {loading && !items && <Spinner label="Loading items..." />}

      {items && (
        <>
          <p className="result-count" aria-live="polite">
            {items.length} {items.length === 1 ? 'item' : 'items'} found
          </p>
          {items.length === 0 ? (
            <div className="empty-state">
              <h2>No items match your search</h2>
              <p>Try different filters, or report a new item.</p>
            </div>
          ) : (
            <div className={`card-grid ${loading ? 'is-loading' : ''}`}>
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
