import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import BusinessCard from './components/BusinessCard'
import BusinessDetails from './components/BusinessDetails'
import AdminDashboard from './components/AdminDashboard'
import { listBusinesses } from './services/businessService'
import { CITY_OPTIONS, SERVICE_OPTIONS } from './constants/filterOptions'
import {
  buildDetailsHash,
  buildListingHash,
  parseHashRoute,
} from './navigation/hashRoute'

function App() {
  const [route, setRoute] = useState(() => window.location.hash)
  const parsedRoute = parseHashRoute(route)

  useEffect(() => {
    const handleRouteChange = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', handleRouteChange)
    return () => window.removeEventListener('hashchange', handleRouteChange)
  }, [])

  if (parsedRoute.type === 'admin') {
    return (
      <div className="app-shell">
        <header className="topbar">
          <a className="brand" href={buildListingHash()} aria-label="Frigga home">
            <span className="brand-mark" aria-hidden="true">F</span>
            <span>Frigga Services</span>
          </a>
        </header>
        <AdminDashboard onBack={() => {
          window.location.hash = buildListingHash(parsedRoute.filters).slice(1)
        }} />
      </div>
    )
  }

  if (parsedRoute.type === 'details') {
    const listingHash = buildListingHash(parsedRoute.filters)
    return (
      <div className="app-shell">
        <header className="topbar">
          <a className="brand" href={listingHash} aria-label="Frigga home">
            <span className="brand-mark" aria-hidden="true">F</span>
            <span>Frigga Services</span>
          </a>
        </header>
        <BusinessDetails
          id={parsedRoute.id}
          onBack={() => {
            window.location.hash = listingHash.slice(1)
          }}
        />
      </div>
    )
  }

  return (
    <Home
      key={`${parsedRoute.filters.category}|${parsedRoute.filters.location}`}
      initialFilters={parsedRoute.filters}
    />
  )
}

function Home({ initialFilters }) {
  const [draftFilters, setDraftFilters] = useState(initialFilters)
  const [activeFilters, setActiveFilters] = useState(initialFilters)
  const [businesses, setBusinesses] = useState([])
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const latestRequest = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    const requestId = ++latestRequest.current

    async function loadBusinesses() {
      setStatus('loading')
      setErrorMessage('')

      try {
        const results = await listBusinesses(
          {
            category: activeFilters.category.trim(),
            location: activeFilters.location.trim(),
          },
          controller.signal,
        )
        if (requestId !== latestRequest.current) return
        setBusinesses(results)
        setStatus('success')
      } catch (error) {
        if (error.name === 'AbortError') return
        if (requestId !== latestRequest.current) return
        setErrorMessage(error.message || 'Could not load businesses.')
        setStatus('error')
      }
    }

    loadBusinesses()
    return () => controller.abort()
  }, [activeFilters])

  const resultSummary = useMemo(() => {
    const count = businesses.length
    return `${count} ${count === 1 ? 'service' : 'services'} found`
  }, [businesses])

  function applySearch(event) {
    event.preventDefault()
    setActiveFilters(draftFilters)
    window.location.hash = buildListingHash(draftFilters).slice(1)
  }

  function updateDraft(field, value) {
    setDraftFilters((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function clearFilters() {
    const emptyFilters = { category: '', location: '' }
    setDraftFilters(emptyFilters)
    setActiveFilters(emptyFilters)
    window.location.hash = '/'
  }

  const hasFilters =
    activeFilters.category || activeFilters.location

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href={buildListingHash()} aria-label="Frigga home">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Frigga Services</span>
        </a>
        <nav aria-label="Main navigation">
          <a className="nav-link active" href={buildListingHash()}>Discover</a>
          <a className="nav-link" href="#/admin">Admin Dashboard</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">Trusted local help, close to home</p>
          <h1>Find the right service for your day.</h1>
          <p className="hero-copy">
            Search verified local businesses for the repairs and services you need.
          </p>

          <form className="search-panel" onSubmit={applySearch}>
            <div className="field category-field">
              <label htmlFor="category-filter">Service</label>
              <select
                id="category-filter"
                value={draftFilters.category}
                onChange={(event) => updateDraft('category', event.target.value)}
              >
                <option value="">All services</option>
                {SERVICE_OPTIONS.map((service) => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </div>
            <div className="field location-field">
              <label htmlFor="location-filter">City</label>
              <select
                id="location-filter"
                value={draftFilters.location}
                onChange={(event) => updateDraft('location', event.target.value)}
              >
                <option value="">All cities</option>
                {CITY_OPTIONS.map((location) => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>
            <button className="primary-button" type="submit">Search</button>
            <button className="clear-button" type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </form>
        </section>

        <section className="results" aria-labelledby="results-heading">
          <div className="results-heading">
            <div>
              <p className="section-kicker">Local directory</p>
              <h2 id="results-heading">Available businesses</h2>
            </div>
            <p className="result-summary" aria-live="polite">
              {status === 'success' ? resultSummary : ''}
            </p>
          </div>

          {status === 'loading' && (
            <div className="state-card" role="status">
              Loading local businesses…
            </div>
          )}

          {status === 'error' && (
            <div className="state-card error" role="alert">
              <h3>We couldn’t load businesses</h3>
              <p>{errorMessage}</p>
              <p>Check that the backend is running at http://localhost:5000.</p>
            </div>
          )}

          {status === 'success' && businesses.length === 0 && (
            <div className="state-card">
              <h3>{hasFilters ? 'No matching businesses' : 'No businesses yet'}</h3>
              <p>
                {hasFilters
                  ? 'Try a different search, service, or city.'
                  : 'There are currently no listings in the database.'}
              </p>
              {hasFilters && (
                <button type="button" className="secondary-button" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}

          {status === 'success' && businesses.length > 0 && (
            <div className="business-grid">
              {businesses.map((business) => (
                <BusinessCard
                  key={business._id}
                  business={business}
                  onViewDetails={(id) => {
                    window.location.hash = buildDetailsHash(id, activeFilters).slice(1)
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
