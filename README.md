# Rick and Morty — Guess Game (Vite + React)

**Project:** A web app built with Vite + React to explore _Rick and Morty_ characters and play a guessing game where users identify the character shown.

---

## Description

A small frontend application that consumes the public [Rick and Morty API](https://rickandmortyapi.com/) to:

- Display a list of characters.
- Offer a **Guess Game**, where a random character is shown and the user tries to guess their name.
- Keep track of a simple score system and provide visual feedback (celebration gif on success).

Perfect as a practice project using React, Vite, and public APIs.

---

## Features

- Built with Vite + React (React 19).
- Direct use of the public API: `https://rickandmortyapi.com/api`.
- `GuessGame` component handles fetching and comparison logic.
- `Characters` component lists and displays basic character info.
- Light/Dark theme with persistence via `localStorage`.
- Included assets: logo, images, and celebration gif.

---

## Requirements

- Node.js >= 16 (recommended)
- npm or yarn

---

## Local Installation

1. Clone the repository:

   ```bash
   git clone <repo-url>
   cd <project-folder>
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn
   ```

3. Run in development mode:

   ```bash
   npm run dev
   # or
   yarn dev
   ```

   Then open `http://localhost:5173` (or the URL shown by Vite).

4. Build for production:

   ```bash
   npm run build
   # or
   yarn build
   ```

5. Preview the production build:

   ```bash
   npm run preview
   # or
   yarn preview
   ```

---

## Available Scripts (package.json)

- `dev` — Start Vite in development mode.
- `build` — Build for production.
- `preview` — Preview the production build.
- `lint` — Run ESLint checks.

---

## Project Structure (overview)

```
/
├─ index.html
├─ package.json
├─ src/
│  ├─ main.jsx          # Entry point
│  ├─ App.jsx           # Main component (theme and view navigation)
│  ├─ Components/
│  │  ├─ GuessGame.jsx  # Game logic / API fetch
│  │  └─ Characters.jsx # Component to list characters
│  ├─ img/              # Logos and gifs
│  └─ index.css / App.css
└─ vite.config.js
```

---

## How `GuessGame` Works (summary)

- Fetches total character count from `https://rickandmortyapi.com/api/character`.
- Picks random IDs and fetches each character by ID.
- Normalizes names (lowercase + trim) to compare with user input.
- Provides feedback and increases score upon correct guesses.

---

## Best Practices & Suggested Improvements

- Add unit/E2E tests (Jest + Testing Library / Playwright).
- Improve error handling and loading states.
- Implement caching/local storage to reduce API calls during heavy use.
- Add CI (GitHub Actions) for linting, build, and tests.
- Specify Node version and dependency engines in `package.json`.
- Include a `LICENSE` file for public repositories.

---

## Contributing

1. Fork the project.
2. Create a feature branch: `git checkout -b feature/my-change`.
3. Commit your changes: `git commit -m "feat: ..."`
4. Open a Pull Request explaining your changes.

---

## Author

Vicente (personal project).

---

## License

To be added (suggested: MIT or Unlicense for open use and forks).

---

### Final Notes

- No environment variables are required — the app consumes the public API directly.
- For production deployments, consider adding a proxy or caching layer to avoid API rate limits.
