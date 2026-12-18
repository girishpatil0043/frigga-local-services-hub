import { parseBusinessesPayload } from './businessResponse.js'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

async function parseResponse(response) {
  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      payload?.error?.message || `Request failed (${response.status})`
    throw new Error(message)
  }

  return payload
}

export async function listBusinesses(filters = {}, signal) {
  const params = new URLSearchParams()
  const search = filters.search?.trim()
  const category = filters.category?.trim()
  const location = filters.location?.trim()

  if (search) params.set('search', search)
  if (category) params.set('category', category)
  if (location) params.set('location', location)

  const query = params.toString()
  const response = await fetch(
    `${API_BASE_URL}/api/businesses${query ? `?${query}` : ''}`,
    { signal },
  )
  const payload = await parseResponse(response)

  return parseBusinessesPayload(payload)
}

export async function getBusiness(id, signal) {
  const response = await fetch(
    `${API_BASE_URL}/api/businesses/${encodeURIComponent(id)}`,
    { signal },
  )
  const payload = await parseResponse(response)

  if (!payload?.success || !payload.data) {
    throw new Error('The business response was not in the expected format.')
  }

  return payload.data
}

export async function createBusiness(business) {
  const response = await fetch(`${API_BASE_URL}/api/businesses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(business),
  })
  const payload = await parseResponse(response)
  if (!payload?.success || !payload.data) {
    throw new Error('The create-business response was not in the expected format.')
  }
  return payload.data
}

export async function updateBusiness(id, business) {
  const response = await fetch(
    `${API_BASE_URL}/api/businesses/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(business),
    },
  )
  const payload = await parseResponse(response)
  if (!payload?.success || !payload.data) {
    throw new Error('The update-business response was not in the expected format.')
  }
  return payload.data
}

export async function deleteBusiness(id) {
  const response = await fetch(
    `${API_BASE_URL}/api/businesses/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  )
  const payload = await parseResponse(response)
  if (!payload?.success) {
    throw new Error('The delete-business response was not in the expected format.')
  }
  return payload.data
}
