import { useEffect, useState } from 'react'
import { CITY_OPTIONS, SERVICE_OPTIONS } from '../constants/filterOptions'
import {
  createBusiness,
  deleteBusiness,
  listBusinesses,
  updateBusiness,
} from '../services/businessService'

const emptyForm = {
  name: '',
  category: '',
  description: '',
  address: '',
  location: '',
  phone: '',
  rating: '',
}

function AdminDashboard({ onBack }) {
  const [businesses, setBusinesses] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  async function loadBusinesses() {
    setStatus('loading')
    setError('')
    try {
      setBusinesses(await listBusinesses({}))
      setStatus('success')
    } catch (requestError) {
      setError(requestError.message || 'Could not load businesses.')
      setStatus('error')
    }
  }

  useEffect(() => {
    let active = true

    async function initialLoad() {
      try {
        const results = await listBusinesses({})
        if (active) {
          setBusinesses(results)
          setStatus('success')
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Could not load businesses.')
          setStatus('error')
        }
      }
    }

    initialLoad()
    return () => {
      active = false
    }
  }, [])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function validate() {
    const required = ['name', 'category', 'description', 'address', 'location', 'phone']
    const missing = required.filter((field) => !String(form[field]).trim())
    if (missing.length) {
      return `Please complete: ${missing.join(', ')}`
    }
    if (form.rating !== '' && (Number(form.rating) < 0 || Number(form.rating) > 5)) {
      return 'Rating must be between 0 and 5.'
    }
    return ''
  }

  function openAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setMessage('')
    setError('')
    setShowForm(true)
  }

  function openEdit(business) {
    setEditingId(business._id)
    setForm({
      name: business.name || '',
      category: business.category || '',
      description: business.description || '',
      address: business.address || '',
      location: business.location || '',
      phone: business.phone || '',
      rating: business.rating ?? '',
    })
    setMessage('')
    setError('')
    setShowForm(true)
  }

  async function submit(event) {
    event.preventEvent?.()
    event.preventDefault()
    setMessage('')
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      location: form.location.trim(),
      phone: form.phone.trim(),
      ...(form.rating !== '' ? { rating: Number(form.rating) } : {}),
    }
    if (payload.rating === undefined) delete payload.rating

    setError('')
    try {
      if (editingId) {
        await updateBusiness(editingId, payload)
        setMessage('Business updated successfully.')
      } else {
        await createBusiness(payload)
        setMessage('Business created successfully.')
      }
      setShowForm(false)
      setEditingId(null)
      setForm(emptyForm)
      await loadBusinesses()
    } catch (requestError) {
      setError(requestError.message || 'Could not save the business.')
    }
  }

  async function remove(business) {
    if (!window.confirm(`Delete "${business.name}"?`)) return
    setError('')
    setMessage('')
    try {
      await deleteBusiness(business._id)
      setBusinesses((current) =>
        current.filter((item) => item._id !== business._id),
      )
      setMessage('Business deleted successfully.')
    } catch (requestError) {
      setError(requestError.message || 'Could not delete the business.')
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-heading">
        <div>
          <p className="section-kicker">Unprotected MVP interface</p>
          <h1>Admin Dashboard</h1>
        </div>
        <div className="admin-actions">
          <button type="button" className="secondary-button" onClick={onBack}>
            Back to listings
          </button>
          <button type="button" className="primary-button" onClick={openAdd}>
            Add Business
          </button>
        </div>
      </div>

      <div className="security-note" role="note">
        This dashboard is not authenticated or authorized. Authentication and access
        control must be added before public/production use.
      </div>

      {message && <div className="success-message" role="status">{message}</div>}
      {error && <div className="error-message" role="alert">{error}</div>}

      {showForm && (
        <section className="admin-form-card" aria-labelledby="business-form-title">
          <h2 id="business-form-title">{editingId ? 'Edit Business' : 'Add Business'}</h2>
          <form className="business-form" onSubmit={submit}>
            <label>
              Business name
              <input value={form.name} onChange={(event) => updateField('name', event.target.value)} required />
            </label>
            <label>
              Service category
              <select value={form.category} onChange={(event) => updateField('category', event.target.value)} required>
                <option value="">Choose a service</option>
                {SERVICE_OPTIONS.map((service) => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </label>
            <label className="full-width">
              Description
              <textarea value={form.description} onChange={(event) => updateField('description', event.target.value)} required />
            </label>
            <label className="full-width">
              Address
              <input value={form.address} onChange={(event) => updateField('address', event.target.value)} required />
            </label>
            <label>
              City/location
              <select value={form.location} onChange={(event) => updateField('location', event.target.value)} required>
                <option value="">Choose a city</option>
                {CITY_OPTIONS.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </label>
            <label>
              Phone number
              <input value={form.phone} onChange={(event) => updateField('phone', event.target.value)} required />
            </label>
            <label>
              Rating (0–5, optional)
              <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(event) => updateField('rating', event.target.value)} />
            </label>
            <div className="form-actions full-width">
              <button type="submit" className="primary-button">Save Business</button>
              <button type="button" className="clear-button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      {status === 'loading' && <div className="state-card" role="status">Loading businesses…</div>}
      {status === 'error' && <div className="state-card error" role="alert">{error}</div>}
      {status === 'success' && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>City</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {businesses.map((business) => (
                <tr key={business._id}>
                  <td>{business.name}</td>
                  <td>{business.category}</td>
                  <td>{business.location}</td>
                  <td>{typeof business.rating === 'number' ? business.rating.toFixed(1) : '—'}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" onClick={() => openEdit(business)}>Edit</button>
                      <button type="button" className="delete-button" onClick={() => remove(business)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {businesses.length === 0 && <p className="admin-empty">No businesses found.</p>}
        </div>
      )}
    </main>
  )
}

export default AdminDashboard
