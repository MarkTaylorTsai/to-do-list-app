# 待辦清單 (To-do List)

A small to-do list built with React (Create React App) and Bootstrap 5. Items are split into **重要事項** (important) and **一般事項** (normal), and the list is saved in the browser so it survives a page reload.

## Features

- Add an item with Enter (goes to 一般事項) or with the "加入「重要事項」/「一般事項」" buttons
- Mark items done with the checkbox (done items are struck through)
- Edit an item with the 編輯 button or by double-clicking its text (Enter saves, Esc cancels)
- Move an item between 重要 and 一般
- Delete an item, or clear all completed items at once
- Filter by 全部 / 未完成 / 已完成, with a count of remaining items
- Automatic saving to `localStorage` (key `todolist:items`)
- Labelled controls and keyboard-friendly forms; works on narrow screens

## Getting started

Requires Node.js 16 or newer.

```bash
npm install
npm start        # dev server on http://localhost:3000
npm test         # runs the unit tests in src/todos.test.js
npm run build    # production build in build/
```

## Project structure

```
src/
  App.js                 Page layout: input form, filters, the two sections
  components/TodoItem.js One item: checkbox, inline edit, move, delete
  todos.js               Pure helpers (add/edit/toggle/delete/filter, load/save)
  todos.test.js          Unit tests for the helpers
  App.css, index.css     Styles on top of Bootstrap
  index.js               Entry point (React 18 createRoot)
public/                  HTML shell, manifest, icons
```
