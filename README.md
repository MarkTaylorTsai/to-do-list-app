# 待辦清單 (To-do List)

[![CI](https://github.com/MarkTaylorTsai/to-do-list-app/actions/workflows/ci.yml/badge.svg)](https://github.com/MarkTaylorTsai/to-do-list-app/actions/workflows/ci.yml)

A small to-do list built with React, TypeScript and Bootstrap 5. Items are split into **重要事項** (important) and **一般事項** (normal). They can be completed, edited, moved, filtered and cleared, and the list is saved in the browser, so it survives a reload and stays in sync across tabs. It needs no account and no server.

## Features

- Add an item with Enter (goes to 一般事項) or with the "加入「一般事項」/「重要事項」" buttons
- Mark items done with the checkbox (done items are struck through)
- Edit an item with the 編輯 button or by double-clicking its text (Enter saves, Esc cancels, focus returns to the item)
- Move an item between 重要 and 一般
- Delete an item, or clear all completed items at once
- Filter by 全部 / 未完成 / 已完成, with a live count of remaining items
- Automatic saving to `localStorage` (key `todolist:items`), tolerant of corrupted or disabled storage, and synced between open tabs
- Accessible: labelled controls, named sections and action groups, AA contrast, keyboard-friendly editing; installable as a web app (manifest and icons)

## Screenshots

_Add a screenshot of the list with a few items here._

## Tech stack

| Area      | Tools                                                               |
| --------- | ------------------------------------------------------------------- |
| Framework | React 19, TypeScript (strict)                                       |
| Build     | Vite 8                                                              |
| Styling   | Bootstrap 5.3                                                       |
| Testing   | Vitest, React Testing Library, user-event, jsdom, axe-core          |
| Quality   | ESLint (typescript-eslint, react-hooks, jsx-a11y), Prettier         |
| CI        | GitHub Actions (format, lint, type check, tests, build), Dependabot |

## Quick start

Requires Node.js 22 (see `.nvmrc`).

```bash
npm ci
npm run dev       # http://localhost:5173
```

There are no environment variables.

## Scripts

| Script                 | What it does                                |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Start the dev server                        |
| `npm run build`        | Type-check, then build to `dist/`           |
| `npm run preview`      | Serve the production build locally          |
| `npm run lint`         | ESLint                                      |
| `npm run typecheck`    | TypeScript (`tsc -b`)                       |
| `npm test`             | Run the tests once                          |
| `npm run test:watch`   | Run the tests in watch mode                 |
| `npm run coverage`     | Tests with a coverage report in `coverage/` |
| `npm run format`       | Format with Prettier                        |
| `npm run format:check` | Check formatting (used in CI)               |

## Project structure

```
index.html                 HTML shell (title, icons, manifest)
vite.config.ts             Vite + Vitest config
public/                    favicon.svg, app icons, manifest.json, robots.txt
src/
  main.tsx                 Entry point; loads Bootstrap, then index.css
  App.tsx                  Page layout: input form, filters, the two sections
  components/TodoItem.tsx  One item: checkbox, inline edit, move, delete
  hooks/useTodos.ts        List state, saving and cross-tab sync
  todos.ts                 Pure helpers (add/edit/toggle/delete/filter, parse/load/save)
  App.css, index.css       Styles on top of Bootstrap
  **/*.test.ts(x)          Tests
```

## Testing

```bash
npm test
npm run coverage
```

`src/todos.test.ts` covers the list helpers and storage, including corrupted data, duplicate ids and storage that throws. `src/components/TodoItem.test.tsx` covers editing and focus. `src/App.test.tsx` drives the whole app with user-event: adding, completing, filtering, clearing, moving, deleting, restoring from storage, syncing from another tab, and an axe-core accessibility scan.

## Deployment

`npm run build` writes a static site to `dist/` that any static host can serve (Netlify, Vercel, GitHub Pages, Cloudflare Pages). For GitHub Pages under a sub-path, set `base: '/to-do-list-app/'` in `vite.config.ts`.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
