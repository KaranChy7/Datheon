"use strict";

const API = "https://api.openweathermap.org";
const DEFAULT_API_KEY = ""; // Optional: paste your key here for local use. Do not commit it.

const $ = (id) => document.getElementById(id);

// Storage can be unavailable (e.g. privacy modes), so never let it crash the app
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

let apiKey = store.get("owmKey") || DEFAULT_API_KEY;
let units = store.get("units") === "imperial" ? "imperial" : "metric";
let lastQuery = "";
let lastData = null;
let controller = null;

// Escape API/user text before inserting it as HTML
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Networking ---------- */

class WeatherError extends Error {}

async function fetchJSON(path, params, signal) {
  const url = new URL(path, API);
  url.search = new URLSearchParams({ ...params, appid: apiKey });
  const res = await fetch(url, { signal });
  if (!res.ok) {
    const messages = {
      401: "API key rejected. Check it, or wait a while if you only just created it.",
      404: "No weather data found for that location.",
      429: "Too many requests. Wait a minute and try again.",
    };
    throw new WeatherError(messages[res.status] || `Weather service error (HTTP ${res.status}).`);
  }
  return res.json();
}

async function getWeather(city, signal) {
  const places = await fetchJSON("/geo/1.0/direct", { q: city, limit: 1 }, signal);
  if (!places.length) {
    throw new WeatherError(`City "${city}" not found. Check the spelling or add a country code, e.g. "London, GB".`);
  }
  const place = places[0];
  const params = { lat: place.lat, lon: place.lon, units };
  const [current, forecast] = await Promise.all([
    fetchJSON("/data/2.5/weather", params, signal),
    fetchJSON("/data/2.5/forecast", params, signal),
  ]);
  return { place, current, forecast, units };
}

async function search(city) {
  city = city.trim();
  if (!city) return showError("Enter a city name.");
  if (!apiKey) {
    $("keyPanel").hidden = false;
    $("keyInput").focus();
    lastQuery = city;
    return showError("Add your API key first.");
  }

  controller?.abort();                       // a newer search replaces an older one
  const mine = (controller = new AbortController());
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; mine.abort(); }, 10000);

  lastQuery = city;
  $("error").hidden = true;
  $("results").hidden = true;
  $("loading").hidden = false;
  $("searchBtn").disabled = true;

  try {
    const data = await getWeather(city, mine.signal);
    if (mine !== controller) return;
    render(data);
    lastData = data;
    store.set("city", city);
  } catch (err) {
    if (mine !== controller) return;
    lastData = null;
    setTheme("default");
    if (timedOut) showError("The request timed out. Check your connection and try again.");
    else if (err instanceof WeatherError) showError(err.message);
    else if (err instanceof TypeError) showError("Network problem. Check your internet connection.");
    else showError("Something went wrong while reading the weather data.");
    console.error(err);
  } finally {
    clearTimeout(timer);
    if (mine === controller) {
      $("loading").hidden = true;
      $("searchBtn").disabled = false;
    }
  }
}

function showError(message) {
  $("error").textContent = message;
  $("error").hidden = false;
}

/* ---------- Rendering ---------- */

function themeFor(weather) {
  const id = weather.id;                      // OpenWeatherMap condition code
  const night = weather.icon.endsWith("n");
  const wet = id < 600;                       // thunderstorm, drizzle, rain
  if (night) return wet ? "night-rain" : "night";
  if (id < 300) return "storm";
  if (wet) return "rainy";
  if (id < 700) return "snowy";
  if (id < 800) return "misty";
  if (id <= 801) return "sunny";              // clear or a few clouds
  return "cloudy";                            // scattered to overcast
}

function setTheme(name) {
  const box = $("backgrounds");
  if (box.lastElementChild.classList.contains(name)) return;
  const layer = document.createElement("div");
  layer.className = `bg ${name}`;
  box.append(layer);
  void layer.offsetWidth;                     // force reflow so the fade runs
  layer.classList.add("active");
  while (box.children.length > 2) box.firstElementChild.remove();
}

const iconURL = (code) => `https://openweathermap.org/img/wn/${encodeURIComponent(code)}@2x.png`;

// Shift by the city's UTC offset, then format as UTC to get the city's local time
const cityDate = (unix, offset) => new Date((unix + offset) * 1000);
const fmt = (date, options) => date.toLocaleString("en-US", { ...options, timeZone: "UTC" });

// Collapse 3-hour forecast slots into one summary per local day
function dailySummaries(list, offset, today) {
  const days = new Map();
  for (const slot of list) {
    const key = cityDate(slot.dt, offset).toISOString().slice(0, 10);
    if (key <= today) continue;
    if (!days.has(key)) days.set(key, []);
    days.get(key).push(slot);
  }
  return [...days.values()].slice(0, 5).map((slots) => {
    const fromNoon = (s) => Math.abs(cityDate(s.dt, offset).getUTCHours() - 12);
    const midday = slots.reduce((best, s) => (fromNoon(s) < fromNoon(best) ? s : best));
    return {
      date: cityDate(midday.dt, offset),
      high: Math.max(...slots.map((s) => s.main.temp_max)),
      low: Math.min(...slots.map((s) => s.main.temp_min)),
      weather: midday.weather[0],
      partial: slots.length < 8,
    };
  });
}

function render({ place, current, forecast, units }) {
  const metric = units === "metric";
  const deg = metric ? "°C" : "°F";
  const offset = current.timezone;
  const now = cityDate(current.dt, offset);
  const weather = current.weather[0];
  const wind = metric
    ? `${Math.round(current.wind.speed * 3.6)} km/h`   // API gives m/s
    : `${Math.round(current.wind.speed)} mph`;
  const region = [place.state, place.country].filter(Boolean).join(", ");

  $("current").innerHTML = `
    <div>
      <h2>${esc(place.name)}</h2>
      <p class="muted">${esc(region)}</p>
      <p class="muted">Observed ${fmt(now, { weekday: "short", hour: "numeric", minute: "2-digit" })} local time</p>
      <p class="condition">${esc(weather.description)}</p>
    </div>
    <div class="temp-row">
      <img src="${iconURL(weather.icon)}" alt="${esc(weather.main)}">
      <div>
        <div class="temp">${Math.round(current.main.temp)}${deg}</div>
        <div class="muted">Feels like ${Math.round(current.main.feels_like)}${deg}</div>
      </div>
    </div>`;

  $("metrics").innerHTML = [
    ["💧 Humidity", `${current.main.humidity}%`],
    ["💨 Wind speed", wind],
    ["🧭 Pressure", `${current.main.pressure} hPa`],
  ].map(([label, value]) => `<div class="card metric">${label}<strong>${esc(value)}</strong></div>`).join("");

  const today = now.toISOString().slice(0, 10);
  $("forecast").innerHTML = dailySummaries(forecast.list, offset, today).map((d) => `
    <article class="card day">
      <strong>${fmt(d.date, { weekday: "short" })}</strong>
      <span class="muted">${fmt(d.date, { month: "short", day: "numeric" })}</span>
      <img src="${iconURL(d.weather.icon.replace("n", "d"))}" alt="${esc(d.weather.description)}" title="${esc(d.weather.description)}">
      <strong>${Math.round(d.high)}${deg}</strong>
      <span class="lo">${Math.round(d.low)}${deg}</span>
      ${d.partial ? '<span class="muted">partial day</span>' : ""}
    </article>`).join("");

  setTheme(themeFor(weather));
  $("results").hidden = false;
}

// If an icon image fails to load, show an emoji for the same condition
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName !== "IMG") return;
  const code = img.src.match(/(\d\d)[dn]@2x/)?.[1];
  const emoji = { "01": "☀️", "02": "🌤️", "03": "☁️", "04": "☁️", "09": "🌧️", "10": "🌦️", "11": "⛈️", "13": "❄️", "50": "🌫️" };
  const span = document.createElement("span");
  span.className = "icon-fallback";
  span.setAttribute("role", "img");
  span.setAttribute("aria-label", img.alt);
  span.textContent = emoji[code] || "🌡️";
  img.replaceWith(span);
}, true);

/* ---------- Events ---------- */

function updateUnitButton() {
  $("unitBtn").textContent = units === "metric" ? "Switch to °F" : "Switch to °C";
}

$("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  search($("cityInput").value);
});

$("unitBtn").addEventListener("click", () => {
  units = units === "metric" ? "imperial" : "metric";
  store.set("units", units);
  updateUnitButton();
  if (lastData || !$("loading").hidden) search(lastQuery);
});

$("keyBtn").addEventListener("click", () => {
  $("keyPanel").hidden = !$("keyPanel").hidden;
});

$("keyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  apiKey = $("keyInput").value.trim();
  store.set("owmKey", apiKey);
  $("keyInput").value = "";
  $("keyPanel").hidden = true;
  $("error").hidden = true;
  if (lastQuery) search(lastQuery);
});

updateUnitButton();
if (!apiKey) $("keyPanel").hidden = false;
const savedCity = store.get("city");
if (savedCity) {
  $("cityInput").value = savedCity;
  if (apiKey) search(savedCity);
}
