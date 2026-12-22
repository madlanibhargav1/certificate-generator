#!/usr/bin/env node
// Usage: npm run update-event -- --sheet attendees.xlsx --template certificate.pdf [--title "Event name"] [--keep-event-id]
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'

const args = process.argv.slice(2)
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined }
const sheet = opt('sheet'), template = opt('template'), title = opt('title')
if (!sheet) { console.error('Missing --sheet <file.xlsx|.csv>'); process.exit(1) }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const evDir = path.join(root, 'public/event')
const evFile = path.join(evDir, 'event.json')
const prev = fs.existsSync(evFile) ? JSON.parse(fs.readFileSync(evFile, 'utf8')) : {}

const wb = new ExcelJS.Workbook()
if (sheet.toLowerCase().endsWith('.csv')) await wb.csv.readFile(sheet); else await wb.xlsx.readFile(sheet)
const RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const emails = new Set(); let total = 0
for (const ws of wb.worksheets) ws.eachRow((row) => row.eachCell((cell) => {
  let v = cell.value
  if (v && typeof v === 'object') v = v.text ?? v.result ?? (v.hyperlink || '').replace(/^mailto:/, '')
  if (typeof v !== 'string') return
  v = v.normalize('NFKC').trim().toLowerCase()
  if (RE.test(v)) { total++; emails.add(v) }
}))
if (!emails.size) { console.error('No email addresses found in the sheet.'); process.exit(1) }

const salt = crypto.randomBytes(12).toString('hex')
const hashes = [...emails].map((e) => crypto.createHash('sha256').update(`${salt}:${e}`).digest('hex'))
fs.mkdirSync(evDir, { recursive: true })
fs.writeFileSync(path.join(evDir, 'attendees.json'), JSON.stringify({ hashes }))

if (template) fs.copyFileSync(template, path.join(root, 'public/certificate-template.pdf'))
const keepId = args.includes('--keep-event-id') && prev.eventId
const event = {
  ...prev,
  title: title ?? prev.title ?? '',
  eventId: keepId ? prev.eventId : Date.now().toString(36),
  salt,
  oneCertificatePerEmail: prev.oneCertificatePerEmail ?? true,
  // where the name is drawn, in PDF points (page origin = bottom-left)
  layout: prev.layout ?? { centerX: 620.4, baselineY: 220.403, fontSize: 22, minFontSize: 13, maxWidth: 330 },
  placeholderFontSize: prev.placeholderFontSize ?? 22,
}
fs.writeFileSync(evFile, JSON.stringify(event, null, 2))
console.log(`✔ ${emails.size} unique emails (${total - emails.size} duplicates ignored)`)
console.log(`✔ template: ${template ? 'replaced' : 'unchanged'} · event id: ${event.eventId}`)
console.log('Now run: npm run build   (then upload dist/)')
