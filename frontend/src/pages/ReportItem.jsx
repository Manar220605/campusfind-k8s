import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert';
import { createItem } from '../services/api';
import { todayString } from '../utils/format';

// Same rules as the backend (backend/src/utils/validateItem.js).
function validate(form) {
  const errors = {};
  const name = form.name.trim();
  if (!name) errors.name = 'Item name is required.';
  else if (name.length > 100) errors.name = 'Item name must be 100 characters or fewer.';

  if (form.description.length > 1000) errors.description = 'Description must be 1000 characters or fewer.';

  if (!form.location.trim()) errors.location = 'Location is required.';
  else if (form.location.trim().length > 150) errors.location = 'Location must be 150 characters or fewer.';

  if (!form.date) errors.date = 'Date is required.';
  else if (form.date > todayString()) errors.date = 'Date cannot be in the future.';

  if (!form.contact_info.trim()) errors.contact_info = 'Contact information is required.';
  else if (form.contact_info.trim().length > 150) errors.contact_info = 'Contact information must be 150 characters or fewer.';

  return errors;
}

export default function ReportItem() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    name: '',
    description: '',
    type: searchParams.get('type') === 'Found' ? 'Found' : 'Lost',
    location: '',
    date: todayString(),
    contact_info: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    // Clear the error of the field being edited.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const created = await createItem(form);
      navigate(`/items/${created.id}`, { state: { message: 'Item reported successfully.' } });
    } catch (err) {
      // Show field errors from the API next to the fields, if there are any.
      if (err.status === 400 && Object.keys(err.details).length) setErrors(err.details);
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  const isLost = form.type === 'Lost';

  // Small helper so every field renders its label, input and error the same way.
  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    className: errors[name] ? 'input-error' : undefined,
  });
  const fieldError = (name) =>
    errors[name] && (
      <span id={`${name}-error`} className="field-error">
        {errors[name]}
      </span>
    );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Report an Item</h1>
          <p className="page-subtitle">Fill in the details so the owner (or finder) can get in touch.</p>
        </div>
      </div>

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        {submitError && <Alert kind="error">{submitError}</Alert>}

        <fieldset className="type-toggle">
          <legend>Item type</legend>
          <label className={`type-option type-lost ${isLost ? 'selected' : ''}`}>
            <input type="radio" name="type" value="Lost" checked={isLost} onChange={handleChange} />
            I lost something
          </label>
          <label className={`type-option type-found ${!isLost ? 'selected' : ''}`}>
            <input type="radio" name="type" value="Found" checked={!isLost} onChange={handleChange} />
            I found something
          </label>
        </fieldset>

        <div className="form-field">
          <label htmlFor="name">
            Item name <span className="required">*</span>
          </label>
          <input type="text" placeholder="e.g. Black backpack" maxLength={100} {...fieldProps('name')} />
          {fieldError('name')}
        </div>

        <div className="form-field">
          <label htmlFor="description">Description</label>
          <textarea
            rows={4}
            placeholder="Colour, brand, distinguishing marks..."
            maxLength={1000}
            {...fieldProps('description')}
          />
          {fieldError('description')}
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="location">
              {isLost ? 'Where did you lose it?' : 'Where did you find it?'} <span className="required">*</span>
            </label>
            <input type="text" placeholder="e.g. Library, 2nd floor" maxLength={150} {...fieldProps('location')} />
            {fieldError('location')}
          </div>

          <div className="form-field">
            <label htmlFor="date">
              {isLost ? 'Date lost' : 'Date found'} <span className="required">*</span>
            </label>
            <input type="date" max={todayString()} {...fieldProps('date')} />
            {fieldError('date')}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="contact_info">
            Contact information <span className="required">*</span>
          </label>
          <input
            type="text"
            placeholder="Email address or phone number"
            maxLength={150}
            {...fieldProps('contact_info')}
          />
          {fieldError('contact_info')}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Submit Report'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)} disabled={submitting}>
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}
