export function parseBusinessesPayload(payload) {
  if (!payload?.success || !Array.isArray(payload.data)) {
    throw new Error('The businesses response was not in the expected format.')
  }

  return payload.data
}
