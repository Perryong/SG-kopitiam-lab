# GitHub Pages

1. In repository Settings → Pages, select **GitHub Actions** as the source.
2. Open a pull request targeting `main` to run the Node.js checks and Playwright visitor journeys. When changes reach `main`, **Check and deploy to GitHub Pages** runs the same checks before deploying the static site. You can also select **Run workflow** from its Actions page.
3. Wait for the workflow to succeed, then open https://perryong.github.io/SG-kopitiam-lab/.

Relative paths support repository subpaths. There is no backend, API key or build step. Keep every module and vendor file together.

The downloadable ZIP excludes itself. Upload it under `downloads/kopitiam-lab-source.zip` if you want the footer download to work on your GitHub-hosted copy, or remove that footer link.

To run the desktop and phone browser checks locally, start in `tests/browser` with Node.js 24 and Python 3 available. Run `npm ci`, `npx playwright install chromium`, then `npm test`. Playwright starts and stops its own local site server.
