# Matador Map Quiz

[Play on GitHub Pages](https://aimargz.github.io/comp484-project4/)

Find five landmarks at California State University, Northridge. Double-click the building in Google Maps or double-tap on a touch screen. Each round reveals the correct area in green for a hit or red for a miss. The result includes a score out of five and elapsed time. Personal bests stay on the device, with time breaking ties.

## Google Maps setup

1. For a class prototype, sign in with a personal Google account and [generate a Maps Demo Key](https://developers.google.com/maps/documentation/javascript/demo-key). For a standard key, enable the Maps JavaScript API, restrict the key to that API, and set its website restriction to `https://aimargz.github.io/*`. GitHub Pages sends the origin to Google across domains.
2. Open [Actions secrets](https://github.com/aimargz/comp484-project4/settings/secrets/actions/new). Save the browser key as `GOOGLE_MAPS_API_KEY`.
3. Under [Settings → Pages](https://github.com/aimargz/comp484-project4/settings/pages), select **GitHub Actions** as the build source. Open [Publish campus quiz](https://github.com/aimargz/comp484-project4/actions/workflows/pages.yml), select **Run workflow**, and choose **main**. The workflow includes the browser key in the published site and keeps it out of the source history.
4. Open the website and check that the map header reads **Google Maps**. With no key or if Google is unavailable, the quiz opens a separately labeled campus sketch for practice. Each map has its own personal best.

## Local development

Run `python3 -m http.server 8000` from the repository and open `http://localhost:8000`. The bundled sketch works immediately. To test the Google map locally, assign your development browser key in your local `maps-config.js` and authorize localhost for that key. Keep the local key out of commits.

## Location data

The five landmark objects in `locations.js` pair geographic answer rectangles with areas on the practice sketch. The first four are University Library, Manzanita Hall, Jacaranda Hall, and Bayramian Hall. Sierra Hall is a provisional fifth stop pending confirmation from the instructor’s assigned-location sheet.

The practice plan is an original, simplified diagram of central campus. The answer rectangles are approximate gameplay areas. Reference material includes the [CSUN campus map](https://www.csun.edu/csun-maps), [CSUN’s room-location data example](https://www.csun.edu/web-dev/api/waldo/), [University Library](https://library.csun.edu/about/building-floor-maps), and location coordinates for [Bayramian Hall](https://mapcarta.com/W432157498), [Manzanita Hall](https://mapcarta.com/W432157581), and [Sierra Hall](https://mapcarta.com/23136878). Bayramian and Manzanita coordinates use data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

Google Maps references for [map events](https://developers.google.com/maps/documentation/javascript/events), [fixed map interaction](https://developers.google.com/maps/documentation/javascript/interaction), and [rectangles](https://developers.google.com/maps/documentation/javascript/examples/rectangle-simple).
