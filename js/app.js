const GEO_ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_ENDPOINT = "https://api.open-meteo.com/v1/forecast";
const STORAGE_KEYS = {
  lang: "meteo-public-lang",
  theme: "meteo-public-theme",
};

const DOM = {
  form: document.getElementById("search-form"),
  cityInput: document.getElementById("city-input"),
  loader: document.getElementById("loader"),
  error: document.getElementById("error"),
  result: document.getElementById("result"),
  rawData: document.getElementById("raw-data"),
  structuredData: document.getElementById("structured-data"),
  subtitle: document.getElementById("subtitle"),
  cityLabel: document.getElementById("city-label"),
  searchBtn: document.getElementById("search-btn"),
  forecastTitle: document.getElementById("forecast-title"),
  dataTitle: document.getElementById("data-title"),
  rawTitle: document.getElementById("raw-title"),
  structuredTitle: document.getElementById("structured-title"),
  langToggle: document.getElementById("lang-toggle"),
  themeToggle: document.getElementById("theme-toggle"),
  cityName: document.getElementById("city-name"),
  currentTemp: document.getElementById("current-temp"),
  currentDetails: document.getElementById("current-details"),
  forecastList: document.getElementById("forecast-list"),
  appTitle: document.querySelector(".app-header h1"),
  searchHelp: document.getElementById("search-help"),
};

const state = {
  lang: "fr",
  theme: "light",
};

const i18n = {
  fr: {
    title: "Meteo Publique",
    subtitle:
      "MVP: consommation d'une API publique, structuration des donnees, gestion du chargement et des erreurs.",
    cityLabel: "Ville",
    cityPlaceholder: "Ex: Paris",
    search: "Rechercher",
    loading: "Chargement des donnees...",
    forecast: "Previsions (3 jours)",
    dataTitle: "Donnees brutes vs donnees structurees",
    rawTitle: "Donnees brutes (API)",
    structuredTitle: "Donnees structurees (app)",
    themeLight: "Mode clair",
    themeDark: "Mode sombre",
    emptyCity: "Veuillez saisir une ville.",
    locationError: "Impossible de recuperer la localisation pour cette ville.",
    cityNotFound: "Aucune ville correspondante n'a ete trouvee.",
    weatherError: "Impossible de recuperer les donnees meteo actuellement.",
    unknownError: "Une erreur inconnue est survenue.",
    wind: "Vent",
    variableConditions: "Conditions variables",
    searchHelp: "Saisissez un nom de ville puis lancez la recherche.",
    langToggleAria: "Passer l'interface en anglais",
    themeToLightAria: "Activer le mode clair",
    themeToDarkAria: "Activer le mode sombre",
  },
  en: {
    title: "Public Weather",
    subtitle:
      "MVP: public API consumption, data structuring, loading states, and clear error handling.",
    cityLabel: "City",
    cityPlaceholder: "Ex: Paris",
    search: "Search",
    loading: "Loading data...",
    forecast: "Forecast (3 days)",
    dataTitle: "Raw data vs structured data",
    rawTitle: "Raw data (API)",
    structuredTitle: "Structured data (app)",
    themeLight: "Light mode",
    themeDark: "Dark mode",
    emptyCity: "Please enter a city.",
    locationError: "Unable to fetch location for this city.",
    cityNotFound: "No matching city was found.",
    weatherError: "Unable to fetch weather data right now.",
    unknownError: "An unknown error occurred.",
    wind: "Wind",
    variableConditions: "Variable conditions",
    searchHelp: "Type a city name, then submit your search.",
    langToggleAria: "Switch interface to French",
    themeToLightAria: "Enable light mode",
    themeToDarkAria: "Enable dark mode",
  },
};

const WEATHER_LABELS = {
  0: { fr: "Ciel degage", en: "Clear sky" },
  1: { fr: "Principalement degage", en: "Mainly clear" },
  2: { fr: "Partiellement nuageux", en: "Partly cloudy" },
  3: { fr: "Couvert", en: "Overcast" },
  45: { fr: "Brouillard", en: "Fog" },
  48: { fr: "Brouillard givrant", en: "Depositing rime fog" },
  51: { fr: "Bruine legere", en: "Light drizzle" },
  53: { fr: "Bruine moderee", en: "Moderate drizzle" },
  55: { fr: "Bruine dense", en: "Dense drizzle" },
  61: { fr: "Pluie legere", en: "Light rain" },
  63: { fr: "Pluie moderee", en: "Moderate rain" },
  65: { fr: "Forte pluie", en: "Heavy rain" },
  71: { fr: "Neige legere", en: "Light snow" },
  73: { fr: "Neige moderee", en: "Moderate snow" },
  75: { fr: "Forte neige", en: "Heavy snow" },
  80: { fr: "Averses legeres", en: "Light showers" },
  81: { fr: "Averses moderees", en: "Moderate showers" },
  82: { fr: "Averses violentes", en: "Violent showers" },
  95: { fr: "Orage", en: "Thunderstorm" },
};

initializeApp();

function initializeApp() {
  hydrateStateFromStorage();
  applyLanguage();
  applyTheme();

  DOM.langToggle.addEventListener("click", toggleLanguage);
  DOM.themeToggle.addEventListener("click", toggleTheme);
  DOM.form.addEventListener("submit", handleSearchSubmit);
}

function getTranslation() {
  return i18n[state.lang];
}

function toggleLanguage() {
  state.lang = state.lang === "fr" ? "en" : "fr";
  savePreference(STORAGE_KEYS.lang, state.lang);
  applyLanguage();
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  savePreference(STORAGE_KEYS.theme, state.theme);
  applyTheme();
}

async function handleSearchSubmit(event) {
  event.preventDefault();

  const city = DOM.cityInput.value.trim();
  const t = getTranslation();

  if (!city) {
    showError(t.emptyCity);
    return;
  }

  clearError();
  setLoading(true);
  hideResult();

  try {
    const location = await fetchLocation(city);
    const weather = await fetchWeather(location.latitude, location.longitude);
    const structured = structureWeatherData(location, weather);

    renderWeather(structured);
    renderDataComparison(weather, structured);
  } catch (error) {
    showError(error.message || t.unknownError);
  } finally {
    setLoading(false);
  }
}

async function fetchLocation(city) {
  const t = getTranslation();
  const url = `${GEO_ENDPOINT}?name=${encodeURIComponent(city)}&count=1&language=${state.lang}&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(t.locationError);
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(t.cityNotFound);
  }

  return data.results[0];
}

async function fetchWeather(latitude, longitude) {
  const t = getTranslation();
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
  });

  const response = await fetch(`${WEATHER_ENDPOINT}?${query.toString()}`);

  if (!response.ok) {
    throw new Error(t.weatherError);
  }

  return response.json();
}

function structureWeatherData(location, apiData) {
  const days = apiData.daily.time.map((date, index) => ({
    date,
    minTemp: apiData.daily.temperature_2m_min[index],
    maxTemp: apiData.daily.temperature_2m_max[index],
    label: mapWeatherCode(apiData.daily.weather_code[index]),
  }));

  return {
    city: `${location.name}, ${location.country}`,
    current: {
      temp: apiData.current.temperature_2m,
      wind: apiData.current.wind_speed_10m,
      label: mapWeatherCode(apiData.current.weather_code),
    },
    forecast: days.slice(0, 3),
  };
}

function renderWeather(data) {
  const t = getTranslation();

  DOM.cityName.textContent = data.city;
  DOM.currentTemp.textContent = `${Math.round(data.current.temp)}°C`;
  DOM.currentDetails.textContent = `${data.current.label} - ${t.wind} ${Math.round(data.current.wind)} km/h`;

  DOM.forecastList.innerHTML = "";
  data.forecast.forEach((day) => {
    const item = document.createElement("div");
    item.className = "forecast-item";

    const dateText = formatDate(day.date);
    item.innerHTML = `
      <strong>${dateText}</strong>
      <span>${day.label}</span>
      <span>${Math.round(day.minTemp)}°C / ${Math.round(day.maxTemp)}°C</span>
    `;

    DOM.forecastList.appendChild(item);
  });

  DOM.result.classList.remove("hidden");
}

function mapWeatherCode(code) {
  const entry = WEATHER_LABELS[code];
  const t = getTranslation();
  return entry ? entry[state.lang] : t.variableConditions;
}

function formatDate(dateString) {
  const locale = state.lang === "fr" ? "fr-FR" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(dateString));
}

function renderDataComparison(rawData, structuredData) {
  DOM.rawData.textContent = JSON.stringify(rawData, null, 2);
  DOM.structuredData.textContent = JSON.stringify(structuredData, null, 2);
}

function applyLanguage() {
  const t = getTranslation();

  document.documentElement.lang = state.lang;
  document.title = t.title;
  DOM.appTitle.textContent = t.title;
  DOM.subtitle.textContent = t.subtitle;
  DOM.cityLabel.textContent = t.cityLabel;
  DOM.cityInput.placeholder = t.cityPlaceholder;
  DOM.searchBtn.textContent = t.search;
  DOM.searchHelp.textContent = t.searchHelp;
  DOM.loader.textContent = t.loading;
  DOM.forecastTitle.textContent = t.forecast;
  DOM.dataTitle.textContent = t.dataTitle;
  DOM.rawTitle.textContent = t.rawTitle;
  DOM.structuredTitle.textContent = t.structuredTitle;
  DOM.langToggle.textContent = state.lang === "fr" ? "EN" : "FR";
  DOM.langToggle.setAttribute("aria-label", t.langToggleAria);
  DOM.themeToggle.textContent =
    state.theme === "light" ? t.themeDark : t.themeLight;
  DOM.themeToggle.setAttribute(
    "aria-label",
    state.theme === "light" ? t.themeToDarkAria : t.themeToLightAria,
  );
}

function applyTheme() {
  const t = getTranslation();

  document.body.setAttribute("data-theme", state.theme);
  DOM.themeToggle.textContent =
    state.theme === "light" ? t.themeDark : t.themeLight;
  DOM.themeToggle.setAttribute(
    "aria-label",
    state.theme === "light" ? t.themeToDarkAria : t.themeToLightAria,
  );
  DOM.themeToggle.setAttribute("aria-pressed", String(state.theme === "dark"));
}

function hydrateStateFromStorage() {
  const savedLang = readPreference(STORAGE_KEYS.lang);
  const savedTheme = readPreference(STORAGE_KEYS.theme);

  if (savedLang === "fr" || savedLang === "en") {
    state.lang = savedLang;
  }

  if (savedTheme === "light" || savedTheme === "dark") {
    state.theme = savedTheme;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Local storage can be unavailable in some contexts; app still works.
  }
}

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setLoading(isLoading) {
  DOM.loader.classList.toggle("hidden", !isLoading);
}

function showError(message) {
  DOM.error.textContent = message;
  DOM.error.classList.remove("hidden");
}

function clearError() {
  DOM.error.textContent = "";
  DOM.error.classList.add("hidden");
}

function hideResult() {
  DOM.result.classList.add("hidden");
}
