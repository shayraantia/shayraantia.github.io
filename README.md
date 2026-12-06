# shayra.com

The personal site of Shayra Antia, served as a static build on GitHub Pages.

## Current state: live

The site launched at the root of the domain on 5 December 2026, replacing the
holding page. Search engines are welcome: `robots.txt` allows everything and
points at `sitemap.xml`, and no page carries `noindex` except `404.html`.

- **Old `/new-site/` links keep working.** GitHub Pages serves `404.html` for any
  missing path, and that page forwards anything under `/new-site/` to the same
  page at the root.
- **`/partners/reach` is kept on purpose but linked from nowhere** and left out of
  the sitemap. Share it directly when it is useful.

## What this repository is

A pre-rendered export of a React application, **since edited in place**. The
HTML here is ahead of the source it was exported from: the December 2026 revamp
(film heroes, the rooms logo row, the What I am building page, one footer on
every page, contact forms) exists only in this repository.

**Do not re-export from the source project and copy the result over this
repository.** That would discard the revamp. Port the changes to the source
first, or keep editing here.

## Layout

| Path | What it is |
|---|---|
| `index.html` and one folder per page | Home, story (`about`), for leaders (`the-room`), for brands (`partners`, with `portfolio`, `lookbook`, `reach`), what I am building (`privacypal`), the journal, guides, links |
| `extras.css`, `extras.js` | The revamp layer over the compiled stylesheet: film heroes, the logo row and its phone marquee, reveals, the contact form styling |
| `contact.js` | The contact forms. Every link with `data-form="intro\|partnership\|hospitality\|booking\|note"` opens its form; its `mailto:` href is the fallback without scripts |
| `images/logos/` | The rooms logos, all seven as one-colour alpha masks (ink, turning berry on hover). `privacypal.png` is made from PrivacyPal's published logo. No attribution line is shown on this site (Shayra's decision, 2026-12-05: PrivacyPal carries the attribution) |
| `_next/static/` | Compiled stylesheet and the brand typefaces |
| `media/` | Background films and their posters |
| `collateral/`, `downloads/` | Partnership briefs and downloadable files |
| `404.html` | Not-found page; forwards old `/new-site/` links |
| `sitemap.xml`, `robots.txt` | Open to search engines |
| `index.md`, `llms.txt` | The site for AI agents. `index.md` is the whole site as one Markdown document (who she is, why work with her, every contact route, guidance for agents); `llms.txt` is the standard short entry point that links to it. Every page links to `index.md` from its head (`rel="alternate" type="text/markdown"`) and from the footer ("For AI agents"). Update `index.md` whenever a page's facts change |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | The S in Young Serif, in the site red `#a3394a`. The SVG shows the S alone in light browser tabs and on a bone tile in dark ones; the ICO (16, 32, 48) and the 180px touch icon use the tile |
| `images/og/shayra-share.jpg` | The link-preview image (1200x630) every page names in its Open Graph and X tags. Her face sits inside the centred square some apps crop to |
| `CNAME` | The custom domain |
| `.nojekyll` | Required. Without it Jekyll drops `_next/`, because it starts with an underscore |
| `service-worker.js` | Retires the previous site's service worker. Do not delete |

## Contact forms

Messages are delivered by **Web3Forms** (`api.web3forms.com`) to me@shayra.com.
Spam is stopped by **hCaptcha**, using Web3Forms' shared free-plan site key and
checked on Web3Forms' server, plus a hidden honeypot field.

The access key in `contact.js` is public by design: it can only send mail to
that one inbox, and the server rejects any submission without a valid hCaptcha
token. On `localhost` the forms use hCaptcha's test key, so sends from a local
preview are refused; test on the live site.

If a send fails, the visitor is offered a `mailto:` link with their message
already filled in.

## Caching

`extras.css`, `extras.js` and `contact.js` are loaded with a `?v=` stamp. Bump it
on every page when any of them changes, or returning visitors keep the old file.
