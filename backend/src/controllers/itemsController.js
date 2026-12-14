const pool = require('../config/db');
const { validateItem, TYPES, STATUSES } = require('../utils/validateItem');

const COLUMNS = 'id, name, description, type, location, date, contact_info, status, created_at';
const EDITABLE_FIELDS = ['name', 'description', 'type', 'location', 'date', 'contact_info', 'status'];

// Helpers -------------------------------------------------------------------

function badRequest(res, message, details) {
  return res.status(400).json({ error: message, ...(details && { details }) });
}

// Returns the numeric id, or null after sending a 400 response.
function readId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    badRequest(res, 'Item id must be a positive integer.');
    return null;
  }
  return id;
}

async function findById(id) {
  const [rows] = await pool.query(`SELECT ${COLUMNS} FROM items WHERE id = ?`, [id]);
  return rows[0] || null;
}

// Handlers ------------------------------------------------------------------

// GET /api/items?type=Lost&status=Active&search=bag
async function getItems(req, res) {
  const { type, status, search } = req.query;
  const conditions = [];
  const params = [];

  if (type) {
    if (!TYPES.includes(type)) return badRequest(res, `type must be one of: ${TYPES.join(', ')}.`);
    conditions.push('type = ?');
    params.push(type);
  }
  if (status) {
    if (!STATUSES.includes(status)) return badRequest(res, `status must be one of: ${STATUSES.join(', ')}.`);
    conditions.push('status = ?');
    params.push(status);
  }
  if (typeof search === 'string' && search.trim()) {
    // Escape LIKE wildcards so users can search for "%" or "_" literally.
    const escaped = search.trim().replace(/[\\%_]/g, (ch) => `\\${ch}`);
    conditions.push('name LIKE ?');
    params.push(`%${escaped}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM items ${where} ORDER BY created_at DESC, id DESC`,
    params
  );
  res.json(rows);
}

// GET /api/items/:id
async function getItemById(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const item = await findById(id);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  res.json(item);
}

// POST /api/items
async function createItem(req, res) {
  const { errors, values } = validateItem(req.body || {});
  if (Object.keys(errors).length) return badRequest(res, 'Validation failed.', errors);

  const [result] = await pool.query(
    `INSERT INTO items (name, description, type, location, date, contact_info, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [values.name, values.description, values.type, values.location, values.date, values.contact_info, values.status]
  );
  res.status(201).json(await findById(result.insertId));
}

// PUT /api/items/:id  (send all fields, or just the ones you want to change)
async function updateItem(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const body = req.body || {};
  const changes = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) changes[field] = body[field];
  }
  if (!Object.keys(changes).length) {
    return badRequest(res, `Send at least one of: ${EDITABLE_FIELDS.join(', ')}.`);
  }

  const existing = await findById(id);
  if (!existing) return res.status(404).json({ error: 'Item not found.' });

  // Merge the changes into the stored item, then validate the complete result.
  const { errors, values } = validateItem({ ...existing, ...changes });
  if (Object.keys(errors).length) return badRequest(res, 'Validation failed.', errors);

  await pool.query(
    `UPDATE items
     SET name = ?, description = ?, type = ?, location = ?, date = ?, contact_info = ?, status = ?
     WHERE id = ?`,
    [values.name, values.description, values.type, values.location, values.date, values.contact_info, values.status, id]
  );
  res.json(await findById(id));
}

// DELETE /api/items/:id
async function deleteItem(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const [result] = await pool.query('DELETE FROM items WHERE id = ?', [id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found.' });
  res.json({ message: 'Item deleted.', id });
}

module.exports = { getItems, getItemById, createItem, updateItem, deleteItem };
