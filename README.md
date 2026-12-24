# Atmos — Live Weather Dashboard

**Thiranex Web Development Internship — Task 4: Asynchronous JavaScript & RESTful APIs**

A responsive weather dashboard built with semantic HTML, CSS and vanilla JavaScript. It uses Open-Meteo's public Geocoding and Forecast REST APIs; no API key or backend is required.

## Features
- Search weather by city name.
- Fetch coordinates using the Open-Meteo Geocoding API.
- Fetch current conditions and a seven-day forecast.
- Uses Fetch API, `async`/`await`, promises and JSON parsing.
- Displays temperature, apparent temperature, humidity, wind speed/direction and precipitation.
- Weather condition descriptions and forecast icons.
- Celsius/Fahrenheit switch without another API request.
- Dark/light theme with persistent preference using `localStorage`.
- Loading feedback, invalid-city handling, network error handling, HTTP error handling and invalid/incomplete JSON handling.
- Responsive desktop, tablet and mobile layout.
- Accessible labels, focus styles, live error announcements and reduced-motion support.

## Project structure
```text
thiranex-webdev-task4/
├── index.html
├── css/styles.css
├── js/main.js
└── README.md
```

## Run locally
1. Extract the ZIP.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser or use VS Code Live Server.
4. Chennai weather loads by default. Search for another city.

## APIs
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

The app requests current and daily forecast fields and uses `timezone=auto` for local forecast dates.

## Task requirement checklist
- [x] Fetch API and `async`/`await`
- [x] REST API requests and nested JSON parsing
- [x] Error handling for network/API failures
- [x] City search
- [x] Temperature, humidity and wind speed
- [x] Dynamic rendering of weather data
- [x] Responsive UI

## Deploy with GitHub Pages
1. Create a public repository named `thiranex-webdev-task4`.
2. Upload the contents of this folder to the repository root (not the ZIP file).
3. Go to **Settings → Pages**.
4. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.

## Attribution
Weather data is provided by [Open-Meteo](https://open-meteo.com/). An internet connection is required to search cities and retrieve live weather data.
