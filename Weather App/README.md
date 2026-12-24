# SkyCast - Live Weather Telemetry

## Chalaune tarika
1. https://openweathermap.org/api ma free account banaera API key linus.
2. `index.html` browser ma kholnus (teenai files ekai folder ma hunuparcha).
3. API key paste garera Save garnus, ani city search garnus.

Naya key active huna kehi samaya lagna sakcha.

## Requirements
| Requirement | Kaha cha (script.js / style.css) |
|---|---|
| async/await fetch ra try-catch | `fetchJSON`, `getWeather`, `search` |
| Temperature, condition, icon, humidity, wind, pressure | `render` |
| 5-day forecast, Array.map() | `dailySummaries`, `render` |
| Sunny / rainy / night background | `themeFor`, `setTheme` |
| Loading spinner ra invalid city error | `search`, `showError` |
| Flexbox layout | `style.css` |

API key source code ma rakhera GitHub ma push nagarnus.
