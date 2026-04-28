# To-Do List App

A lightweight, client-side to-do list built with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies.

<img src="./screenshot.png" alt="project screenshot">

## Features

- **Add tasks** — type a task and press **Add** or hit Enter
- **Complete tasks** — click the circle marker to toggle completion; completed tasks are visually struck through
- **Edit tasks** — double-click a task text or press the pencil button to edit inline
- **Delete tasks** — remove a task with the trash button
- **Drag & drop reorder** — drag tasks up or down to rearrange them
- **Filter view** — switch between **All**, **Active**, and **Completed** tabs
- **Dark / light theme** — toggle between themes with the sun/moon button in the header
- **Persistent storage** — tasks and theme preference survive page reloads via `localStorage`
- **Responsive** — layout adapts for small screens (≤ 480 px)

## Keyboard Shortcuts

| Context       | Key    | Action      |
| ------------- | ------ | ----------- |
| Task input    | Enter  | Add task    |
| Inline editor | Enter  | Save edit   |
| Inline editor | Escape | Cancel edit |

## Getting Started

No build step required. Open `index.html` directly in a browser:

```bash
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

Or serve it locally with any static server, for example:

```bash
npx serve .
```

## Project Structure

```
├── index.html   # App markup and semantic HTML structure
├── styles.css   # All styles — light & dark themes via CSS custom properties
└── script.js    # App logic — rendering, CRUD operations, drag & drop, theme
```

## Technical Notes

- **No build tools or dependencies** — a single HTML file, one stylesheet, one script
- **CSS custom properties** drive both the light and dark themes; toggling the `dark` class on `<body>` switches the entire palette
- **`localStorage`** persists the task list as a JSON array and the selected theme separately
- **HTML5 Drag and Drop API** handles task reordering with visual drag/drop feedback
- **`aria-live="polite"`** on the task list and `aria-pressed` on completion markers provide basic screen-reader support

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). No polyfills required.
