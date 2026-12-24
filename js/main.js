/* Atmos — Asynchronous JavaScript & REST APIs */
"use strict";

const API = {
  geocoding: "https://geocoding-api.open-meteo.com/v1/search",
  forecast: "https://api.open-meteo.com/v1/forecast"
};
const THEME_KEY = "atmos-weather-theme";
const DEFAULT_CITY = "Chennai";
const $ = (selector) => document.querySelector(selector);

const ui = {
  form: $("#search-form"), input: $("#city"), search: $(".search"),
  button: $("#search-btn"), hint: $("#hint"), error: $("#error"),
  weather: $("#weather"), theme: $("#theme")
};
let state = { place: null, data: null, unit: "celsius", requestId: 0 };

const weatherMap = {
  0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
  45:["Fog","🌫️"],48:["Rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Dense drizzle","🌧️"],
  56:["Freezing drizzle","🌧️"],57:["Dense freezing drizzle","🌧️"],61:["Slight rain","🌧️"],63:["Moderate rain","🌧️"],
  65:["Heavy rain","🌧️"],66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Light snow","🌨️"],
  73:["Snowfall","❄️"],75:["Heavy snow","❄️"],77:["Snow grains","❄️"],80:["Rain showers","🌦️"],
  81:["Moderate showers","🌧️"],82:["Heavy showers","⛈️"],85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],
  95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Thunderstorm with heavy hail","⛈️"]
};

function weatherFor(code) { return weatherMap[code] || ["Conditions unavailable","🌡️"]; }

function setLoading(loading) {
  ui.search.classList.toggle("loading", loading);
  ui.button.disabled = loading;
  ui.input.disabled = loading;
  ui.weather.setAttribute("aria-busy", String(loading));
}
function showError(message) {
  ui.error.textContent = message;
  ui.error.hidden = false;
}
function clearError() { ui.error.hidden = true; ui.error.textContent = ""; }

async function getJSON(url, operation) {
  let response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" } });
  } catch (err) {
    throw new Error(`Network error while ${operation}. Check your internet connection and try again.`);
  }
  if (!response.ok) {
    if (response.status === 429) throw new Error("Too many requests. Wait a moment and try again.");
    if (response.status >= 500) throw new Error("The weather service is temporarily unavailable. Please try again.");
    throw new Error(`Unable to ${operation} (HTTP ${response.status}).`);
  }
  try { return await response.json(); }
  catch (err) { throw new Error(`The weather service returned invalid JSON while ${operation}.`); }
}

async function searchCity(name) {
  const url = new URL(API.geocoding);
  url.search = new URLSearchParams({name:name.trim(),count:"8",language:"en",format:"json"}).toString();
  const result = await getJSON(url, "search for this city");
  if (!Array.isArray(result.results) || result.results.length === 0) {
    throw new Error(`We couldn't find "${name}". Check the spelling or try another city.`);
  }
  return result.results;
}

async function getWeather(latitude, longitude) {
  const url = new URL(API.forecast);
  url.search = new URLSearchParams({
    latitude:String(latitude), longitude:String(longitude),
    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone:"auto", forecast_days:"7", wind_speed_unit:"kmh"
  }).toString();
  const data = await getJSON(url, "load the weather forecast");
  if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new Error("The weather service returned incomplete data. Please try again.");
  }
  return data;
}

async function loadCity(name) {
  const id = ++state.requestId;
  setLoading(true); clearError();
  ui.hint.textContent = `Finding live weather for ${name.trim()}...`;
  try {
    const results = await searchCity(name);
    if (id !== state.requestId) return;
    const place = results[0];
    const data = await getWeather(place.latitude, place.longitude);
    if (id !== state.requestId) return;
    state.place = place; state.data = data;
    render();
    ui.input.value = "";
    ui.hint.textContent = `Showing live conditions for ${place.name}. Search another city anytime.`;
  } catch (error) {
    if (id !== state.requestId) return;
    showError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    ui.hint.textContent = "Search again with another city name.";
  } finally {
    if (id === state.requestId) setLoading(false);
  }
}

function toDisplay(celsius) {
  return state.unit === "fahrenheit" ? celsius * 9 / 5 + 32 : celsius;
}
function temp(value) { return `${Math.round(toDisplay(value))}°`; }
function windDirection(degrees) {
  const points = ["N","NE","E","SE","S","SW","W","NW"];
  return points[Math.round(Number(degrees) / 45) % 8] || "—";
}
function formatDate(value, timezone) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Local date unavailable";
  return new Intl.DateTimeFormat("en", {weekday:"long",month:"long",day:"numeric",timeZone:timezone || "UTC"}).format(date);
}

function renderForecast(daily, timezone) {
  const fragment = document.createDocumentFragment();
  daily.time.forEach((date,index) => {
    const [label,icon] = weatherFor(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-day";
    const day = document.createElement("span"); day.className = "day";
    day.textContent = index === 0 ? "Today" : new Intl.DateTimeFormat("en",{weekday:"short",timeZone:timezone || "UTC"}).format(new Date(`${date}T12:00:00`));
    const symbol = document.createElement("span"); symbol.className = "icon"; symbol.textContent = icon; symbol.title = label;
    const range = document.createElement("span"); range.className = "range";
    const high = document.createElement("span"); high.textContent = temp(daily.temperature_2m_max[index]);
    const low = document.createElement("span"); low.className = "low"; low.textContent = temp(daily.temperature_2m_min[index]);
    range.append(high,low);
    const rain = document.createElement("span"); rain.className = "rain";
    const chance = daily.precipitation_probability_max?.[index];
    rain.textContent = chance == null ? label : `💧 ${chance}% rain`;
    card.append(day,symbol,range,rain); fragment.append(card);
  });
  $("#forecast").replaceChildren(fragment);
}

function render() {
  if (!state.data || !state.place) return;
  const {current,daily} = state.data;
  const unit = state.unit === "celsius" ? "°C" : "°F";
  const [condition,icon] = weatherFor(current.weather_code);
  $("#place").textContent = state.place.name;
  $("#region").textContent = [state.place.admin1,state.place.country].filter(Boolean).join(", ") || "Selected location";
  $("#temperature").textContent = Math.round(toDisplay(current.temperature_2m));
  $("#condition").textContent = condition;
  $("#weather-icon").textContent = current.is_day ? icon : (icon === "☀️" ? "🌙" : icon);
  $("#feels").textContent = `Feels like ${temp(current.apparent_temperature)}`;
  $("#humidity").innerHTML = `${Math.round(current.relative_humidity_2m)}<em>%</em>`;
  $("#wind").innerHTML = `${Math.round(current.wind_speed_10m)}<em> km/h</em>`;
  $("#wind-dir").textContent = `Direction ${windDirection(current.wind_direction_10m)}`;
  $("#rain").innerHTML = `${Number(current.precipitation).toFixed(1)}<em> mm</em>`;
  $("#feels-metric").innerHTML = `${Math.round(toDisplay(current.apparent_temperature))}<em>°</em>`;
  $("#local-date").textContent = formatDate(current.time,state.data.timezone);
  $("#daylight").textContent = current.is_day ? "Daytime conditions" : "Nighttime conditions";
  $("#updated").textContent = new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(new Date());
  document.querySelectorAll(".unit").forEach(button => {
    const active = button.dataset.unit === state.unit;
    button.classList.toggle("active",active);
    button.setAttribute("aria-pressed",String(active));
  });
  renderForecast(daily,state.data.timezone);
}

function applyTheme(theme,save=false) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  $('meta[name="theme-color"]').content = theme === "light" ? "#f1f5fb" : "#0a1120";
  ui.theme.textContent = theme === "light" ? "☾" : "☼";
  ui.theme.setAttribute("aria-label",theme === "light" ? "Switch to dark mode" : "Switch to light mode");
  ui.theme.setAttribute("aria-pressed",String(theme === "light"));
  if (save) { try { localStorage.setItem(THEME_KEY,theme); } catch (err) { /* Session theme still works. */ } }
}
function savedTheme() {
  try { return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark"; }
  catch (err) { return "dark"; }
}

ui.form.addEventListener("submit",event => {
  event.preventDefault();
  const name = ui.input.value.trim();
  if (!name) { ui.hint.textContent = "Enter a city name before searching."; ui.input.focus(); return; }
  loadCity(name);
});
ui.theme.addEventListener("click",() => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark",true));
document.querySelectorAll(".unit").forEach(button => button.addEventListener("click",() => {
  if (state.unit !== button.dataset.unit) { state.unit = button.dataset.unit; render(); }
}));

applyTheme(savedTheme());
loadCity(DEFAULT_CITY);
