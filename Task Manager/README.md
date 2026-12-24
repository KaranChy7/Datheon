# TaskFlow — Productivity Dashboard

A responsive task manager built with HTML, CSS and vanilla JavaScript.

## Features
- Full task CRUD: create, read, update and delete
- Work, Personal and Study categories
- Due dates and overdue indicators
- High, Medium and Low priority
- Mark tasks complete / active
- All, Active and Completed filters
- Search by task title, description or category
- Category filtering
- Dashboard statistics and completion progress
- Browser localStorage persistence
- Light / dark theme
- Responsive layout and task animations
- Clear all completed tasks

## Run locally
1. Extract the project folder.
2. Open `index.html` in your browser, or use the VS Code Live Server extension.
3. Add tasks. They are saved in this browser's localStorage.

## Data storage
Tasks are stored under the `taskflow_tasks` key in localStorage. Theme preference is stored under `taskflow_dark`.

## Notes
Data is local to the browser and device. Clearing browser site data or using another browser/device will not transfer tasks.
