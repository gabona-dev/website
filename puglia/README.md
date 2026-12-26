# A Villa in Puglia

A static website in HTML, CSS and plain JavaScript. No framework, no build step, no cookies and nothing loaded from other companies' servers.

To look at it on your computer, open `index.html` in a browser. To test the form or the Italian version as visitors will see them, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Files

```
index.html              the whole site, one page
privacy.html            privacy policy template
css/styles.css          colours, type and every section, written for phones
css/responsive.css      changes for larger screens
js/config.js            settings: form address, contact email, languages
js/translations.js      language switching, and the messages scripts show
js/i18n/it.js           all the Italian text
js/main.js              header and mobile menu
js/animations.js        the opening movement of the photographs
js/gallery.js           full-screen photograph viewer
js/contact.js           form checks and sending
assets/images           photographs
assets/fonts            Roboto Serif and Instrument Sans (open licence, included)
tools/prepare-images.py optional helper for new photographs
robots.txt, sitemap.xml for search engines
```

## The design in brief

- **Idea.** The house is one long horizontal line, so the site is built from horizontal lines and flat fields. The type is a light serif set wide and low, like the roof.
- **The days.** One day is told as seven bands of colour that stack until morning to night is on screen at once. It uses no pictures, because no daytime photographs were supplied and none were invented.
- **Movement.** Photographs open once, outward from a horizontal line. It is switched off for visitors who ask for reduced motion.
- **Colours** are variables at the top of `css/styles.css`.

## Replacing photographs

**Simplest way:** keep the same file names and shapes, and overwrite the files in `assets/images`. Each photograph has one `.jpg` (also used by the full-screen viewer) and one or more `.webp` versions, where the number is the width in pixels.

**With the helper:** name your originals `terrace`, `garden`, `pool`, `facade`, `drive` and `horizon` (`.jpg` or `.png`), put them in one folder outside this project, then:

```
pip install pillow
python tools/prepare-images.py path/to/that/folder
```

It writes every crop and size, and also removes GPS data from the photographs. The crops are listed at the top of the script. From larger originals it also writes larger files, for example `hero-2400.webp`. Add them to the matching `srcset` in `index.html`:

```html
srcset="assets/images/hero-800.webp 800w, assets/images/hero-1452.webp 1452w, assets/images/hero-2400.webp 2400w"
```

If the shape of a picture changes, update its `width` and `height`. If the subject changes, update its `alt` text, and the matching line in `js/i18n/it.js`.

| Name | Used for | Best original |
|---|---|---|
| terrace | opening picture, terrace detail, link preview | landscape, 3000 px wide or more, sky at the top right for the headline |
| garden | garden | landscape 4:3 |
| pool | whole house, pool detail | from above, house and pool centred, without people, cars or covers on the furniture |
| facade | house after dark | landscape, the full width of the house |
| drive | private sale | portrait or square |
| horizon | Puglia | wide, without the house |

**Photographs still worth taking:** interiors, breakfast outside, the pool in full daylight, and close details of stone, leaves and water. An interiors block is ready in `index.html`: search for `INTERIORS`.

Upload only the web versions of the photographs to this repository, never the originals.

## Updating the text

English is written directly in `index.html`. Italian is in `js/i18n/it.js`. They are linked by a key:

```html
<h3 data-i18n="pool.title">A straight length of water</h3>
```
```js
'pool.title': 'Una linea d’acqua',
```

Change the English in the HTML and the Italian on the line with the same key. In the Italian file use the curly apostrophe `’`, because a straight `'` ends the text. Form messages in English are at the top of `js/translations.js`.

**Adding a language**, for example German:

1. Copy `js/i18n/it.js` to `js/i18n/de.js`, change `window.I18N.it` to `window.I18N.de` and translate the right-hand side.
2. Add `'de'` to `languages` in `js/config.js`.
3. Next to each `Italiano` link in both HTML files add `<a href="?lang=de" lang="de" hreflang="de" data-lang="de">Deutsch</a>`.
4. Add matching `hreflang` lines in `index.html` and `sitemap.xml`.

Each language has its own address (`?lang=it`), but its text is put in place by JavaScript. Google can index this, though less reliably than a separate page. If Italian search traffic becomes important, make a translated `it/index.html`.

## Turning on email

A static website cannot send email by itself. Until a service is connected, the form tells visitors that nothing was sent. It never shows a false confirmation.

**With Formspree**

1. Create an account at formspree.io and a new form that delivers to your address.
2. Copy its address, which looks like `https://formspree.io/f/abcdwxyz`.
3. Paste it into `js/config.js`:
   ```js
   enquiryEndpoint: 'https://formspree.io/f/abcdwxyz',
   ```
4. Publish, send yourself a test enquiry and confirm that it arrives. Check the spam folder too.
5. In Formspree, restrict the form to your domain and turn on spam filtering. Name Formspree in the privacy policy.

The form address is public by design. Never put a password or secret key in `config.js`.

**With your own endpoint** (Cloudflare Worker, Netlify or AWS function): use its address in the same place. It receives a `POST` with form data and must answer with a 2xx status only when the email has been accepted, must allow your domain through CORS, and must check every field again on the server.

Fields sent: `name`, `email`, `country`, `enquiry_type`, `preferred_dates`, `guests`, `message`, `privacy_consent`, `language`, `_subject`, and `_gotcha`. The last is a hidden spam trap that must be empty.

`contactEmail` in `config.js` is optional. If set, visitors are offered it when sending fails. It also becomes visible to spammers.

## Publishing on GitHub Pages

1. On github.com choose **New repository**. A public repository works on the free plan.
2. Choose **uploading an existing file**, drag in everything inside this folder (not the folder itself) and choose **Commit changes**. `index.html` must be at the top level.
3. Open **Settings**, then **Pages**. Under **Source** choose **Deploy from a branch**, then branch `main` and folder `/ (root)`, and save.
4. After a minute or two the address appears on that page.
5. For your own domain, enter it under **Custom domain**, follow GitHub's DNS instructions and tick **Enforce HTTPS**.

A public repository is visible to everyone, including its history.

## Search engines

- After publishing, add the site to Google Search Console and submit `sitemap.xml`.
- `robots.txt` only works at the top of a domain, so it has no effect at `name.github.io/project/`. With a custom domain it does.
- The structured data in `index.html` contains only facts confirmed in the brief. Do not add coordinates or a street address.
