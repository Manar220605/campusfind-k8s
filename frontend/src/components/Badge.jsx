// Colour-coded labels: Lost = red, Found = green, Active = blue, Resolved = grey.
export function TypeBadge({ type }) {
  return <span className={`badge badge-${type.toLowerCase()}`}>{type}</span>;
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      {status === 'Resolved' ? '✓ ' : ''}
      {status}
    </span>
  );
}
