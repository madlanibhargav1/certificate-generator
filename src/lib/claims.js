// Shared "one certificate per email" register, stored in Firebase Firestore through its plain REST API
// (no SDK, no server code). Setup: see README. If public/backend.json has no projectId, this is skipped
// and the app falls back to a per-browser check.
const BASE = import.meta.env.BASE_URL
let cfgPromise

export function loadBackend() {
  if (!cfgPromise) {
    cfgPromise = fetch(`${BASE}backend.json`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => (c && c.projectId && c.apiKey ? c : null))
      .catch(() => null)
  }
  return cfgPromise
}

const docUrl = (c, eventId, id) =>
  `${c.host || 'https://firestore.googleapis.com'}/v1/projects/${c.projectId}/databases/(default)/documents/claims-${eventId}${id ? `/${id}` : ''}`

const NET_ERR = 'We could not reach the certificate server. Please check your internet and try again.'

/** @returns {Promise<boolean>} true if this email already has a certificate */
export async function isClaimed(cfg, eventId, id) {
  let res
  try { res = await fetch(`${docUrl(cfg, eventId, id)}?key=${encodeURIComponent(cfg.apiKey)}`) } catch { throw new Error(NET_ERR) }
  if (res.status === 200) return true
  if (res.status === 404) return false
  throw new Error(NET_ERR)
}

/** Atomically registers the email. @returns {Promise<'ok'|'exists'>} */
export async function claim(cfg, eventId, id) {
  let res
  try {
    res = await fetch(`${docUrl(cfg, eventId)}?documentId=${id}&key=${encodeURIComponent(cfg.apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { t: { stringValue: new Date().toISOString() } } }),
    })
  } catch { throw new Error(NET_ERR) }
  if (res.status === 200) return 'ok'
  if (res.status === 409 || res.status === 403) return 'exists' // rules only allow create, so a repeat is refused
  throw new Error(NET_ERR)
}
