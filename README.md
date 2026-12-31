# nullsequitur Terminal Portfolio

**Live at:** [https://nullsequitur.com](https://nullsequitur.com)

An interactive, terminal-first personal portfolio built from scratch for Lampros Trifyllis, a Theoretical Physics PhD and AI Engineer.

The site relies exclusively on vanilla web technologies (HTML5, CSS3, ES6 modules) to create a deeply immersive retro-computing experience. It features a custom virtual filesystem, a command registry, dynamic UI rendering, accessibility tools, and the [Albedo](https://albedo.nullsequitur.com/) eclipse-inspired color system.

## Architecture & Features

- **No Build Tools**: Pure ES6 modules (`import/export`) directly in the browser. Zero bundlers (No Webpack, Vite, or Babel).
- **Virtual Filesystem (`js/filesystem.js`)**: A custom tree structure parsed from `js/content.js`. Supports absolute/relative path resolution (`cd ../dir`, `cd ~`) and tab-completion.
- **Command Engine (`js/commands.js`)**: Extensible command registry supporting Unix-like and portfolio commands: `fetch`, `settings`, `whoami`, `skills`, `clear`, `help`, `ls`, `cd`, `cat`, `pwd`, `contact`, `cv`, `history`, `theme`, `projects`, `sudo`, `echo`.
- **Tab-Replaces-Terminal UX**: Seamless visual switching between the command line interface and visual graphical content sections.
- **Albedo Color System & Settings TUI**: Supports all four OKLCH-calibrated [Albedo](https://github.com/nullsequitur/albedo) flavors (`Umbra`, `Penumbra`, `Antumbra`, `Corona`), plus CRT scanline effects, blinking cursor toggle, and font size controls via both the navbar dropdown and the keyboard-navigable Settings TUI.

## Local Development

Because the site uses standard ES Modules, it must be served over HTTP/HTTPS (opening `index.html` directly via `file://` will trigger CORS errors).

1. Install dependencies (only required for local server and testing):
   ```bash
   npm install
   ```

2. Sync the latest Albedo CSS theme tokens (uses local `../albedo/dist/` or falls back to the latest GitHub release):
   ```bash
   npm run sync-themes
   # Or fetch directly from the latest published GitHub release:
   node scripts/sync-themes.mjs --remote
   ```

3. Start the local server:
   ```bash
   npm run serve
   ```
   *(This boots a local web server on `http://localhost:8080`. Since there is no build step, you can edit any HTML/CSS/JS file and simply refresh your browser to see changes instantly).*

## Testing

The project uses **Vitest** with JSDOM for blazingly fast, isolated unit testing of the filesystem logic, command routing, state management, navbar, themes, and DOM updates.

- **Run all tests once**:
  ```bash
  npm test
  ```
- **Run tests in Watch Mode (for active development)**:
  ```bash
  npm run test:watch
  ```
- **Generate Coverage Report**:
  ```bash
  npm run test:coverage
  ```

## Deployment (GitHub Pages)

The repository uses **GitHub Actions** for CI/CD.
Whenever code is pushed to the `main` branch, the `.github/workflows/deploy.yml` pipeline automatically triggers:
1. Fetches the latest published [Albedo](https://github.com/nullsequitur/albedo/releases/latest) release stylesheet (`node scripts/sync-themes.mjs --remote`).
2. Runs the full Vitest test suite (`npm test`).
3. If all tests pass, assembles the static files (stripping test files) and deploys them to GitHub Pages.

**To enable this on a fork or new repository:**
Go to your Repository Settings > Pages > "Build and deployment source" and set it to **"GitHub Actions"**.
