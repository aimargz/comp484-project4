# Matador Map Quiz

[Play the quiz](https://aimargz.github.io/comp484-project4/)

Find five landmarks at California State University, Northridge. Double-click a building on the map to make your guess. The correct area appears in green after a hit and red after a miss. After five locations, the quiz shows your score and time. A timer and saved personal best add a replay challenge.

## Google Maps setup

1. Sign in with a personal Google account and [get a Maps Demo Key](https://developers.google.com/maps/documentation/javascript/demo-key) for the class prototype.
2. In the repository, open **Settings → Secrets and variables → Actions → New repository secret**. Set the name to `GOOGLE_MAPS_API_KEY` and paste your key as the secret value.
3. Under **Settings → Pages**, select **GitHub Actions** as the build source. Then open the **Actions** tab, select **Publish campus quiz**, and run the workflow on `main`.
4. Open the quiz and check that the map label says **Google Maps**.

The key is added as an Actions secret, so it does not appear in the repository source history. The site has a clearly labeled practice map available when the Google key has not been added.

## Location data

Each game includes four selected campus locations and the assigned fifth location, Oasis Wellness Center (F4). The quiz presents all five locations in a set sequence, as the assignment specifies five locations per game.

The practice map is an original, simplified diagram of central campus. Geographic answer areas are approximate gameplay boundaries. References include the [CSUN campus map](https://www.csun.edu/csun-maps), the [Oasis campus map](https://w2.csun.edu/oasis/about/map), the [Oasis location record](https://mapcarta.com/N6654110281), and Google's guides to [map events](https://developers.google.com/maps/documentation/javascript/events), [fixed map interaction](https://developers.google.com/maps/documentation/javascript/interaction), and [rectangles](https://developers.google.com/maps/documentation/javascript/examples/rectangle-simple).
