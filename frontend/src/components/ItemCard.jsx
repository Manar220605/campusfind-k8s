import { Link } from 'react-router-dom';
import { TypeBadge, StatusBadge } from './Badge';
import Icon from './Icon';
import { formatDate } from '../utils/format';

export default function ItemCard({ item }) {
  return (
    <article className={`item-card item-${item.type.toLowerCase()} ${item.status === 'Resolved' ? 'is-resolved' : ''}`}>
      <div className="badge-row">
        <TypeBadge type={item.type} />
        <StatusBadge status={item.status} />
      </div>
      <h3 className="item-title">{item.name}</h3>
      <p className="item-desc">{item.description || 'No description provided.'}</p>
      <ul className="meta-list">
        <li>
          <Icon name="pin" size={16} /> {item.location}
        </li>
        <li>
          <Icon name="calendar" size={16} /> {formatDate(item.date)}
        </li>
      </ul>
      <Link to={`/items/${item.id}`} className="btn btn-outline btn-block">
        View Details
      </Link>
    </article>
  );
}
