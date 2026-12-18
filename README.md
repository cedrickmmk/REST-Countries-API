# 🌍 Where in the World? — Global Country Explorer & Interactive Presentation App

An interactive, responsive web application built with **HTML5, Tailwind CSS v4, and Vanilla JavaScript (ES6+)** that allows users to explore demographic, geographic, cultural, and visual presentations for 250 countries and territories.

Built as an expanded solution to the [Frontend Mentor REST Countries API with color theme switcher challenge](https://frontendmentor.io).

---

## [Live Demo](https://cedrickmmk.github.io/REST-Countries-API/)

---

## ✨ Key Features

- **Real-Time Search & Region Filtering:** Filter 250 countries simultaneously by name and continent (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`) directly in memory with zero extra network calls.
- **Resilient API Architecture (`data.json` Fallback):** Automatically queries the live REST Countries API first and gracefully falls back to a normalized local `data.json` dataset if the external API experiences downtime or CORS blocks.
- **Persistent Light & Dark Theme Switcher:** Toggles between light and dark color schemes across `index.html` and `detail.html` using Tailwind CSS class-based dark mode and `localStorage`.
- **Dynamic Detail Views & Border Navigation:** Uses `URLSearchParams` (`detail.html?code=USA`) to load comprehensive country statistics and clickable border country links.
- **Live Cultural & Historical Presentations (Wikipedia API):** Fetches multi-paragraph country overviews from the MediaWiki Action API with automatic redirect resolution and dynamic fallback storytelling.
- **Built-In Voice Narrator (Web Speech API):** Converts each country's written presentation into spoken audio using native browser `speechSynthesis`.
- **Video Presentations (`videos.json` + YouTube Fallback):** Embeds curated 4K travel videos for featured countries and generates targeted YouTube presentation links for all remaining nations.
- **Interactive Maps (Leaflet.js + OpenStreetMap):** Renders zoomable geographic maps pinned to each country's exact latitude and longitude coordinates.

---

## 🛠️ Tech Stack & APIs

- **Frontend:** Semantic HTML5, Tailwind CSS v4 (`@tailwindcss/cli`), Vanilla JavaScript (`async/await`, `Promise.all`, `URLSearchParams`)
- **Typography:** [Google Fonts — Nunito Sans](https://google.com) (`300`, `600`, `800`)
- **Data & Media Services:** REST Countries API, local `data.json`, MediaWiki Action API, Leaflet.js, OpenStreetMap, and Web Speech API

---

## 📝 Development Reflection

Building this REST Countries application was a rewarding exercise in combining responsive UI design with resilient front-end data engineering. I began by structuring semantic HTML layouts for both the main directory (`index.html`) and dynamic country view (`detail.html`), configuring Tailwind CSS v4 locally with custom HSL color tokens and class-based dark mode to match the design specifications across mobile, tablet, and desktop breakpoints.

One of the biggest technical challenges occurred when the live REST Countries API intermittently returned Cross-Origin Resource Sharing (CORS) errors, leaving the country grid empty. To solve this, I implemented a `try...catch` fallback layer that automatically loads a local `data.json` file and normalizes its v2 property names (`alpha3Code`, `capital`) to match the v3.1 schema expected by my rendering functions. Similarly, when integrating third-party CDN scripts for Leaflet.js maps and fetching country summaries from Wikipedia, I resolved Subresource Integrity hash mismatches and used `Promise.all()` to fetch Wikipedia cultural introductions alongside curated YouTube video IDs concurrently without slowing down page loads.

Through this project, I strengthened my understanding of client-side state persistence with `localStorage`, URL query parameter routing via `URLSearchParams`, and defensive error handling. For future improvements, I would like to refactor the shared theme and API logic into modular ES files, add skeleton loading placeholders while data initializes, and introduce a side-by-side country comparison tool alongside a bookmarking feature for saving favorite destinations.

---

## 📁 Project Structure

```text
├── index.html # Main directory page with search, region filter & country grid
├── detail.html # Dynamic country detail, presentation, video & map page
├── style.css # Compiled Tailwind CSS v4 stylesheet
├── data.json # Local fallback dataset for 250 countries & territories
├── videos.json # Curated mapping of ISO alpha-3 codes to YouTube video IDs
├── package.json # Tailwind CSS v4 CLI dependencies
├── src/
│ ├── input.css # Tailwind v4 imports, custom dark variant & HSL theme tokens
│ ├── app.js # Homepage fetching, schema normalization, filtering & rendering
│ └── detail.js # Detail page orchestration, Wikipedia API, speech, video & map
└── README.md
```

---

## 👤 Author

- **Cedrick Mbuyamba** — Full-Stack Software Developer
- GitHub: [@cedrickmmb](https://github.com)