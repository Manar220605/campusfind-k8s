// Shared validation for creating / updating an item.
// Returns { errors, values }:
//   errors -> object like { name: 'Item name is required.' } (empty when valid)
//   values -> cleaned values that are safe to store in the database

const TYPES = ['Lost', 'Found'];
const STATUSES = ['Active', 'Resolved'];

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

// Trim a value that must be text. Returns undefined when it is not a string.
function cleanText(value) {
  return typeof value === 'string' ? value.trim() : undefined;
}

function validateItem(data) {
  const errors = {};
  const values = {};

  const name = cleanText(data.name);
  if (!name) errors.name = 'Item name is required.';
  else if (name.length > 100) errors.name = 'Item name must be 100 characters or fewer.';
  else values.name = name;

  if (data.description === undefined || data.description === null) {
    values.description = null;
  } else {
    const description = cleanText(data.description);
    if (description === undefined) errors.description = 'Description must be text.';
    else if (description.length > 1000) errors.description = 'Description must be 1000 characters or fewer.';
    else values.description = description || null;
  }

  if (!TYPES.includes(data.type)) errors.type = `Type must be one of: ${TYPES.join(', ')}.`;
  else values.type = data.type;

  const location = cleanText(data.location);
  if (!location) errors.location = 'Location is required.';
  else if (location.length > 150) errors.location = 'Location must be 150 characters or fewer.';
  else values.location = location;

  const date = cleanText(data.date);
  if (!date) errors.date = 'Date is required.';
  else if (!isRealDate(date)) errors.date = 'Date must be a valid date in YYYY-MM-DD format.';
  else if (date > todayString()) errors.date = 'Date cannot be in the future.';
  else values.date = date;

  const contact = cleanText(data.contact_info);
  if (!contact) errors.contact_info = 'Contact information is required.';
  else if (contact.length > 150) errors.contact_info = 'Contact information must be 150 characters or fewer.';
  else values.contact_info = contact;

  const status = data.status === undefined ? 'Active' : data.status;
  if (!STATUSES.includes(status)) errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;
  else values.status = status;

  return { errors, values };
}

module.exports = { validateItem, TYPES, STATUSES };
