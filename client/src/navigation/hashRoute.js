export function parseHashRoute(hash) {
  const raw = (hash || '').startsWith('#') ? hash.slice(1) : (hash || '')
  const [path = '/', query = ''] = raw.split('?')
  const params = new URLSearchParams(query)

  if (path === '/admin') {
    return { type: 'admin', filters: getFilters(params) }
  }

  if (path.startsWith('/businesses/')) {
    const encodedId = path.slice('/businesses/'.length)
    let id = encodedId
    try {
      id = decodeURIComponent(encodedId)
    } catch {
      // Keep malformed route values as-is; the API will validate them.
    }
    return { type: 'details', id, filters: getFilters(params) }
  }

  return { type: 'home', filters: getFilters(params) }
}

export function getFilters(params) {
  return {
    category: (params.get('category') || '').trim(),
    location: (params.get('location') || '').trim(),
  }
}

export function buildListingHash(filters = {}) {
  const params = new URLSearchParams()
  const category = (filters.category || '').trim()
  const location = (filters.location || '').trim()
  if (category) params.set('category', category)
  if (location) params.set('location', location)
  const query = params.toString()
  return `#/${query ? `?${query}` : ''}`
}

export function buildDetailsHash(id, filters = {}) {
  const params = new URLSearchParams()
  const category = (filters.category || '').trim()
  const location = (filters.location || '').trim()
  if (category) params.set('category', category)
  if (location) params.set('location', location)
  const query = params.toString()
  return `#/businesses/${encodeURIComponent(id)}${query ? `?${query}` : ''}`
}
