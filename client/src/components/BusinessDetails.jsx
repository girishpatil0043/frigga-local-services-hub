import { useEffect, useState } from 'react'
import { getBusiness } from '../services/businessService'

function BusinessDetails({ id, onBack }) {
  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadBusiness() {
      setStatus('loading')
      setErrorMessage('')

      try {
        const result = await getBusiness(id, controller.signal)
        setBusiness(result)
        setStatus('success')
      } catch (error) {
        if (error.name === 'AbortError') return
        setErrorMessage(error.message || 'Could not load business details.')
        setStatus('error')
      }
    }

    loadBusiness()
    return () => controller.abort()
  }, [id])

  if (status === 'loading') {
    return (
      <main className="details-page">
        <div className="state-card" role="status">Loading business details…</div>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="details-page">
        <div className="state-card error" role="alert">
          <h1>Business unavailable</h1>
          <p>{errorMessage}</p>
          <button type="button" className="secondary-button" onClick={onBack}>
            Back to listings
          </button>
        </div>
      </main>
    )
  }

  const rating =
    typeof business.rating === 'number' ? `${business.rating.toFixed(1)} / 5` : 'Not available'

  return (
    <main className="details-page">
      <button type="button" className="back-button" onClick={onBack}>
        ← Back to listings
      </button>
      <article className="details-card">
        <span className="category-badge">{business.category}</span>
        <h1>{business.name}</h1>
        <p className="details-rating"><strong>Rating:</strong> {rating}</p>
        <p className="details-description">{business.description}</p>
        <dl className="details-list">
          <div>
            <dt>Address</dt>
            <dd>{business.address}</dd>
          </div>
          <div>
            <dt>City / location</dt>
            <dd>{business.location}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{business.phone}</dd>
          </div>
        </dl>
      </article>
    </main>
  )
}

export default BusinessDetails
