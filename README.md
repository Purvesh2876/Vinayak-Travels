# Vinayak-Travels

Website for Vinayak Travels, Ahmedabad: plain HTML, CSS and JavaScript, live at https://travelvinayak.com through GitHub Pages.

Same layout as our other sites: the finished site sits at the root, and the files that build it sit in `_build/`. GitHub Pages does not publish folders whose names start with `_`.

## Folders

| Path | What it is |
|---|---|
| `index.html`, `about/`, `services/`, `tour-packages/`, `contact/`, `photo-credits/`, `404.html` | The finished pages. **Do not edit by hand**: they are rewritten by every build. |
| `assets/` | Built styles (`site.css`), scripts and photographs. |
| `sitemap.xml`, `robots.txt` | Written by the build for travelvinayak.com. |
| `CNAME` | The custom domain (added on GitHub). |
| `_build/data/packages.js` | Every tour: itinerary, hotels, inclusions, notes and departure dates. Translated from the client's Gujarati brochures. |
| `_build/data/site.js` | Phone numbers, WhatsApp number, address and Instagram, used on every page. |
| `_build/pages/home.html` | The homepage sections. |
| `FLEET` in `_build/build.js` | The vehicle types on the Vehicle on Hire page: seats, models and photos (`sedan`, `suv`, `luxury`, `tempo`, `coach`). |
| `_build/assets/` | Source styles, scripts, fonts and photographs. |
| `_build/build.js` | Builds every page from the above. |
| `docs/` | Design concepts and client PDFs. Kept out of git by `.gitignore`. |

## Make a change

1. Edit the file in `_build/` (a tour, a phone number, some text).
2. Run `npm run build` (Node 18 or newer, nothing to install).
3. Check it locally, for example with `npx serve .`.
4. Commit and push. GitHub Pages updates travelvinayak.com.

Pages live at `/<name>/index.html`, so addresses work without `.html`: `/about/`, `/tour-packages/kashmir/` and so on.

## Add or change a tour

1. Edit its entry in `_build/data/packages.js`, or copy an entry to add a new tour.
2. A new tour needs a photo set in `_build/assets/img/`: `<name>-p440.webp`, `-p760.webp`, `-w800.webp` and `-w1600.webp`. Set `image: '<name>'` on the tour.
3. Run `npm run build`.

Prices are not shown anywhere, as the client asked. Every enquiry button opens WhatsApp with the tour, date and number of travellers already written.

## Still to confirm with the client

- **Kerala (7 nights):** the second page of its brochure belongs to the South India tour, so its hotels and dates are missing.
- **Ayodhya, Banaras and Chitrakoot (6 nights):** both files with this name contain other brochures, not this tour.
- **Bhutan:** the PDF says 8 nights, the photos sent on WhatsApp show a 7-night version. The site uses the PDF.
- **Nepal with Kashi and Ayodhya:** says 11 days, but the brochure lists 10.
- **Champaranya:** the file name says 12 days, the brochure says 8 nights and 9 days. The site uses the brochure.
- The year of the departure dates, and the English translation of every itinerary.
