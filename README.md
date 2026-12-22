# IPO & GMP Tracker (Mainline & SME)

A lightweight, zero-dependency static web application to fetch and inspect Mainline and SME IPO details with a focus on **Grey Market Premium (GMP)**. Built with plain HTML, CSS, and JavaScript so it can be hosted completely free on **GitHub Pages**.

## Features

- **Custom API URL Input**: Starts blank with no hardcoded endpoint in the repository—paste your own API URL and click **Fetch IPOs** (remembered locally in your browser's `localStorage` until you click **Clear**).
- **GMP-First Dashboard**:
  - Estimated GMP (₹) & GMP (%)
  - Estimated Listing Price & Estimated Profit per Lot
  - Peak Recorded GMP (₹) & Fire Rating
- **Mainline & SME Filtering**: Filter by category (`All`, `Mainline`, `SME`), status (`Open`, `Upcoming`, `Closed`, `Listed`), search by company name, and sort by GMP %, Est. GMP, Peak GMP, or Subscription.
- **Mobile-Responsive Table & Card Views**: Auto-switches to card view on smaller screens, with swipeable filter chips, responsive grids, and a mobile-friendly detail modal with full issue timeline, P/E, Anchor status, and direct Allotment links.
- **Light & Dark Mode**: Saved automatically in `localStorage`.

## Host for Free on GitHub Pages

1. Commit and push these files (`index.html`, `styles.css`, `app.js`, `README.md`) to a GitHub repository.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select your branch (`main`) and folder (`/ (root)`), then click **Save**.
5. GitHub will publish your live site in ~1 minute at `https://<your-username>.github.io/<repo-name>/`.
