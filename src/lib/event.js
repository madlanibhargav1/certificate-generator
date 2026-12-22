// Event data: which emails may get a certificate. The public file only holds salted SHA-256
// hashes, so visitors can never download a list of real email addresses.
const BASE = import.meta.env.BASE_URL
let cache

export function loadEvent() {
  if (!cache) {
    const get = (f) =>
      fetch(`${BASE}event/${f}`, { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error('Event data could not be loaded. Please try again later.')
        return r.json()
      })
    cache = Promise.all([get('event.json'), get('attendees.json')]).then(([event, att]) => ({
      event,
      hashes: new Set(att.hashes),
    }))
    cache.catch(() => { cache = null })
  }
  return cache
}

export const normalizeEmail = (e) => (e || '').normalize('NFKC').trim().toLowerCase()
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// purpose '' = eligibility hash (public list). purpose 'claim' = id used in the shared register, so the
// public list alone is not enough to pre-claim anyone's certificate.
export async function hashEmail(email, salt, purpose = '') {
  const data = new TextEncoder().encode(`${purpose ? purpose + ':' : ''}${salt}:${normalizeEmail(email)}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Per-browser memory: id -> name printed. Lets the same person re-download (same name) after losing the file.
const key = (eventId) => `aws-sbg-claims-v2:${eventId}`
const read = (eventId) => { try { return JSON.parse(localStorage.getItem(key(eventId)) || '{}') } catch { return {} } }
export const claimedName = (eventId, id) => read(eventId)[id] ?? null
export function markClaimed(eventId, id, name) {
  try { localStorage.setItem(key(eventId), JSON.stringify({ ...read(eventId), [id]: name })) } catch { /* private mode */ }
}
