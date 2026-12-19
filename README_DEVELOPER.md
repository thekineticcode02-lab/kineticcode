# The Kinetic Code - website handoff

Static website (HTML, CSS, JavaScript). No build step, no framework. Open `index.html` in a browser or upload the whole folder to any host.

## Folder structure
```
index.html              page markup (all sections)
css/style.css           all styles; colours and fonts are CSS variables in :root
js/config.js            SETTINGS: contacts, enquiry URL, team list, gallery list  (edit this first)
js/main.js              behaviour (hero, team pop-up, gallery, counters, 3D tilt, enquiry form)
images/                 crest, team/ and gallery/ photos, og.jpg   (see images/MANIFEST.txt)
videos/                 empty, ready for video files             (see videos/README.txt)
backend/                Google Apps Script for enquiries + admin dashboard (see backend/SETUP.txt)
favicon.png, apple-touch-icon.png, robots.txt
```

## Brand
- Palette: navy `#030a2b`, royal `#0b2fa8` / `#1747e6`, gold gradient `#fff1a8` > `#f2c230` > `#b8860b`, text `#f4f6ff`.
- Fonts: Barlow Condensed (headings) and Barlow (body) from Google Fonts. Self-host them if you need no third-party requests.
- Dark theme only, by design (matches the crest).

## Third-party
- GSAP 3.12.5 from cdnjs (gallery animation). If it fails to load, the gallery still shows (no animation). Self-host by downloading `gsap.min.js` into `js/` and changing the script tag in `index.html`.
- Google Fonts (see above).

## Settings you will change (js/config.js)
| Setting | Purpose |
|---|---|
| `WA_NUMBER` | WhatsApp number, digits with country code (e.g. `919800000000`). Enables the WhatsApp buttons. |
| `EMAIL` | Public email. Enables the Email buttons. |
| `ENQUIRY_URL` | Web-app URL of the Apps Script in `backend/`. Without it the form shows an "Instagram" fallback message. |
| `TEAM_PHOTO` | Optional wide team photo behind the hero. |
| `TEAM` | Name, role (`r`), detail lines (`d`), photo path (`p`), and optional `ph` phone, `em` email, `ig` Instagram. Empty contacts fall back to the main Kinetic Code contacts. |
| `GALLERY` | Photo `p`, caption `t`, tile height `h` (300, 400 or 533). Add `v` for a video. |

## How the pieces work
- **Team pop-up:** clicking a card opens a dialog (focus trap, Esc to close). It shows the person's details and contact buttons (call, WhatsApp, email, Instagram).
- **Gallery:** custom masonry layout in `main.js` (shortest-column fill, 4/3/2/1 columns). Entrance animation starts when scrolled into view. Respects `prefers-reduced-motion`.
- **Enquiry form:** `POST` to `ENQUIRY_URL`, `Content-Type: text/plain`, JSON body `{name,email,phone,message,website}` (`website` is a honeypot, must stay empty). Response JSON `{ok:true|false}`. The server stores the row in a Google Sheet, emails the admin and serves a password-protected dashboard (read, pending, resolved, delete).
- **Accessibility:** keyboard-operable cards and dialog, visible focus rings, ARIA labels, reduced-motion support.

## Before launch
1. Fill `WA_NUMBER`, `EMAIL`, `ENQUIRY_URL` in `js/config.js`.
2. In `index.html`, change `og:image` to an absolute URL (`https://yourdomain/images/og.jpg`) and add `og:url` and a canonical link.
3. Replace the placeholder logos in the Collaborations section with real partner logos (currently dashed boxes in `index.html`).
4. Add photos for Alvin James and personal contacts for the team (`config.js`).
5. Get consent for any photos showing children and for any third-party logos (e.g. "spolto", "TVH") visible in the gallery.
6. Send a test enquiry and confirm the email and the dashboard.

## Suggested improvements for a developer
- Serve images with `loading="lazy"` / `srcset` (gallery tiles are CSS backgrounds today) or switch to `<img>` for better SEO and lazy loading.
- Minify CSS/JS and self-host fonts and GSAP for production.
- Add real structured data (LocalBusiness / SportsOrganization JSON-LD) and Google Analytics or Plausible if wanted.
