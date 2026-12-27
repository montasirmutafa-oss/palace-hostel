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

## To change something

Edit the file, then run `node build.mjs` in this folder. You need [Node.js](https://nodejs.org), nothing else.

| To change | Edit |
| --- | --- |
| Prices, long-stay discounts, phone, WhatsApp, LINE, email | `src/config.mjs` |
| Names of partner hospitals | `hospitals` in `src/config.mjs` |
| Check-in and check-out times, children, airport car, payment, cancelling | the last lines of `src/config.mjs` |
| Any sentence, in English or Thai | `src/pages.mjs` |
| Places, hospitals and their routes | `src/places.mjs` |
| Photos of the hostel | `images/` (both sizes), with the size and description of each in `src/house.mjs` |
| The host who greets guests | `src/host.mjs` (the drawing), `greeter` in `js/site.js` (the movement) |
| Photos of places | `images/places/`, with the photographer and licence in `src/photos.json` |
| Colours and layout | `css/site.css` |
| Drawings | `src/art.mjs` |

The prices in `src/config.mjs` are **guide prices**, taken from the hostel's Booking.com page. When they are the prices you want to charge, set `pricesAreReal` to `true`, and the words "Guide price" disappear. A price of `null` shows "Ask us for the price". The discounts for longer stays are still examples.

## Bookings

- **Without the booking system:** the letter opens, and one button puts the booking in WhatsApp, written out and addressed to the hostel. The guest presses send. Other buttons put the letter in their own WhatsApp and email. Nothing is sent by itself.
- **With the booking system:** bookings are saved in your Google Sheet, checked for free rooms, and the letter is emailed automatically. WhatsApp letters are automatic too once part 3 of the guide is done. Follow `booking-system/SETUP.md`. It takes about 20 minutes and is free.

## Putting it online

Upload this whole folder to a web host that allows business websites. GitHub Pages is not meant for [online businesses](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). First set `url` in `src/config.mjs` to the site's address and run `node build.mjs`. This adds link previews and a sitemap for search engines.
