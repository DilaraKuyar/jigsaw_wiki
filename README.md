# Jigsaw Wiki

A Saw film series wiki application built with React and Vite.

> **Note:** Dark Mode is enabled by default and recommended for the best visual experience. You can toggle between Dark and Light modes anytime from the top navigation bar.

## Setup and Running

Node.js 24 LTS is recommended for Windows and macOS. The `npm` bundled with Node.js is sufficient. Open the project folder in your terminal.

**Windows PowerShell**

```powershell
npm.cmd ci
npm.cmd run dev
```

**macOS Terminal**

```bash
npm ci
npm run dev
```

Open the address shown in the terminal in your browser. The default URL is `http://localhost:5173/`. Press `Ctrl+C` to stop the server.

When moving the project to another operating system, do not copy the `node_modules/` or `dist/` folders. Run `npm ci` on the target machine instead so Tailwind, Rollup, and esbuild install their platform-specific dependencies. On Windows, `npm.cmd` avoids PowerShell's execution policy restriction on the `npm.ps1` script.

## TMDB

For live movie and cast data, add your TMDB **Read Access Token** to `.env.local` in the project root:

```dotenv
TMDB_READ_TOKEN=your_tmdb_read_access_token
```

This file is ignored by Git. Restart the Vite server after changing the value. The main interface opens with local editorial content; an internet connection is required for live TMDB data and remote images.

## Production Build and Deployment

**Windows PowerShell**

```powershell
npm.cmd run build
npm.cmd run preview
```

**macOS Terminal**

```bash
npm run build
npm run preview
```

The build output is written to `dist/`. Local preview runs the TMDB proxy using `.env.local`, just like the development server. The default preview URL is `http://localhost:4173/`.

On Vercel, deploy the project root and add `TMDB_READ_TOKEN` to your environment variables so the serverless functions in `api/` are included in the deployment. If you upload only `dist/` to a static host, you will need SPA fallback routing for direct movie and character links as well as a working API proxy for live TMDB data.

## Hidden Keyboard Easter Eggs

While browsing any page (outside search or input fields), try typing these secret keywords on your keyboard:

- `billy` — Briefly summons Billy the puppet across the screen.
- `blood` — Splatters the screen drop by drop into a blood pool over 5 seconds (click anywhere to clear early).
- `spiral` — Draws and spins a glowing red Jigsaw spiral across the center of the screen.
