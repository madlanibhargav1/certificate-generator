# AWS SBG SLTIET – Certificate Generator

React + Tailwind + pdf-lib. Runs fully in the browser: no backend, login or database.

## Run
    npm install
    npm run dev        # local development
    npm run build      # static site in dist/ (deploy to Netlify, Vercel, GitHub Pages, any host)

## How it works
- `public/certificate-template.pdf` is the original certificate. Only the name text is replaced.
- `src/lib/certificate.js` removes the placeholder text and draws the name in Carlito (the template's font), auto-shrinking long names.
- `src/lib/preview.js` renders the real generated PDF with PDF.js for the live preview.
- To change the name position/size, edit the `NAME` constant in `certificate.js`.

## Every new event (admin steps)
1. Put the new Excel sheet (any column layout; every email-looking cell is used) and the new certificate PDF in a folder.
2. Run: `npm run update-event -- --sheet attendees.xlsx --template certificate.pdf --title "Event name"`
3. Run: `npm run build` and upload `dist/` again.

Only emails in the latest sheet can generate a certificate. The public file stores salted SHA-256 hashes, never real emails.
If the new template has the name in a different place, edit `layout` (and `placeholderFontSize`) in `public/event/event.json`.
Use `--keep-event-id` when only fixing the sheet for the same event, so people who already downloaded stay blocked.

## One-time backend setup (Firebase Firestore, free)
This makes "one certificate per email" work across ALL devices.
1. Go to https://console.firebase.google.com → Add project (Analytics not needed).
2. Build → Firestore Database → Create database (production mode, any region).
3. Firestore → Rules tab → paste the contents of `firestore.rules` → Publish.
4. Project settings (gear) → General → Your apps → add a Web app (</>). Copy `projectId` and `apiKey`.
5. Put them in `public/backend.json`:  `{ "projectId": "your-project-id", "apiKey": "AIza..." }`
6. `npm run build` and upload `dist/`.

Notes
- The apiKey is public by design; the rules (not the key) protect data. The site can only check one id and create it once. It can never list, edit or delete.
- Each event uses its own register (`claims-<eventId>`), so running `update-event` starts a fresh one automatically.
- A person on the SAME browser who types the SAME name can re-download if they lost the file. Any other device/name is blocked.
- To manually reset one person: Firebase console → Firestore → delete their document.
- Leave `backend.json` empty to run without a backend (per-browser check only).
- Not tested against live Firebase from here (no account); tested against a mock of its REST API. Do one real test after setup.
