// Name validation + normalisation. Pure functions, no DOM, easy to test.

export const MIN_LETTERS = 2
export const MAX_NAME_LENGTH = 50

const ALLOWED = /^\p{Script=Latin}[\p{Script=Latin}\p{M}.'’\- ]*$/u

function capitalise(word) {
  if (!word) return word
  return word.charAt(0).toLocaleUpperCase() + word.slice(1).toLocaleLowerCase()
}

/** "bhargav  madlani" -> "Bhargav Madlani". Mixed-case input (e.g. "McDonald") is left alone. */
export function tidyCase(name) {
  if (name !== name.toLocaleLowerCase() && name !== name.toLocaleUpperCase()) return name
  return name
    .split(/([ \-'’.])/)
    .map((part) => (/^[ \-'’.]$/.test(part) ? part : capitalise(part)))
    .join('')
}

/** Trim, collapse repeated whitespace, normalise unicode. */
export function cleanName(raw) {
  return (raw || '').normalize('NFC').replace(/\s+/g, ' ').trim()
}

/** @returns {{ valid: boolean, code: string, name: string, error: string }} */
export function validateName(raw) {
  const cleaned = cleanName(raw)
  if (!cleaned) {
    return { valid: false, code: 'empty', name: '', error: 'Please enter your full name to continue.' }
  }
  if (!ALLOWED.test(cleaned)) {
    return {
      valid: false,
      code: 'chars',
      name: cleaned,
      error: 'Please use English letters only (A–Z). Spaces, dots, hyphens and apostrophes are fine.',
    }
  }
  const letters = (cleaned.match(/\p{L}/gu) || []).length
  if (letters < MIN_LETTERS) {
    return { valid: false, code: 'short', name: cleaned, error: 'That looks too short. Please enter your full name.' }
  }
  if (cleaned.length > MAX_NAME_LENGTH) {
    return {
      valid: false,
      code: 'long',
      name: cleaned,
      error: `Your name is a bit too long for the certificate (max ${MAX_NAME_LENGTH} characters). Please shorten it.`,
    }
  }
  return { valid: true, code: 'ok', name: tidyCase(cleaned), error: '' }
}

/** AWS_SBG_SLTIET_Certificate_Bhargav_Madlani.pdf */
export function certificateFileName(name) {
  const slug =
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Student'
  return `AWS_SBG_SLTIET_Certificate_${slug}.pdf`
}
