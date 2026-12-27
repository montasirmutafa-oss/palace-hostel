# Palace Hostel website

A bilingual website (English and Thai) that tells the story of a week in Bangkok in the Thai colours of the days, and takes bookings.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | The story, the garland that shows how long you stay, the rooms, five Thai words, house details |
| `getting-here.html` | Routes from both airports, step by step, with a Thai address to show the driver |
| `travel.html` | Sights in Bangkok and across Thailand, each with a route map and directions from the hostel |
| `treatment.html` | For guests coming to hospital, with hospitals in Bangkok and the way to each |
| `teams.html` | Bed planner for companies and groups |
| `book.html` | Dates and contact, then the room, then **Confirm** |
| `card.html` | The guest's thank-you letter, which opens from an envelope |

## The admin panel

The panel is at `/admin/` on the website. Only people with an account can open it. They can change prices, mark a room as full, change photos, house information, contact details and any text in English or Thai. Each change is on the website straight away, and **History** can undo it.

- An **owner** can also add and remove people. A new person gets a link that works once, for 7 days, and chooses their own password.
- To make a link for a new owner without the panel, for example when every owner has lost their password, use `tools/owner-link.mjs`. The steps are at the top of that file.
- Changes made in the panel are kept in a Cloudflare database, not in these files. They stay on the website after `node build.mjs` and a new upload. Where both changed the same thing, the panel wins.
- If the database can't be reached, visitors see the pages as they were built.

| Part | File |
| --- | --- |
| What can be changed, and the checks | `server/content.mjs` |
| Signing in, saving, history, people | `server/admin.mjs` |
| Putting the changes onto each page | `functions/_middleware.js` |
| The panel's own page | `admin/` |
| The database | `server/schema.sql`, `wrangler.toml` |

## To change something in the files

Edit the file, then run `node build.mjs` in this folder. You need [Node.js](https://nodejs.org), nothing else.

| To change | Edit |
| --- | --- |
| Prices, phone, WhatsApp, LINE, email | `src/config.mjs` |
| Names of partner hospitals | `hospitals` in `src/config.mjs` |
| Check-in and check-out times, children, airport car, payment, cancelling | the last lines of `src/config.mjs` |
| Any sentence, in English or Thai | `src/pages.mjs` (and `src/render.mjs` for the top and bottom of every page) |
| Places, hospitals and their routes | `src/places.mjs` |
| Photos of the hostel | `images/` (both sizes), with the size and description of each in `src/house.mjs` |
| The host who greets guests | `src/host.mjs` (the drawing), `greeter` in `js/site.js` (the movement) |
| Photos of places | `images/places/`, with the photographer and licence in `src/photos.json` |
| Colours and layout | `css/site.css` |
| Drawings | `src/art.mjs` |

The prices in `src/config.mjs` are the full prices, before any sale, from the hostel's Booking.com page. A price of `null` shows "Ask us for the price". There is no discount for longer stays; `longStay` can add one.

## Bookings

- **Without the booking system:** the letter opens, and one button puts the booking in WhatsApp, written out and addressed to the hostel. The guest presses send. Other buttons put the letter in their own WhatsApp and email. Nothing is sent by itself.
- **With the booking system:** bookings are saved in your Google Sheet, checked for free rooms, and the letter is emailed automatically. WhatsApp letters are automatic too once part 3 of the guide is done. Follow `booking-system/SETUP.md`. It takes about 20 minutes and is free.

## Putting it online

The site is on Cloudflare Pages. Run `node build.mjs`, which also gathers the files that go online in `dist/`, then run this in this folder:

```bash
npx wrangler pages deploy --branch main
```

GitHub does not update the website by itself. If the site moves to another address, change `url` in `src/config.mjs` first. The website also works on any other web host if you upload `dist/`, but the admin panel needs Cloudflare.
