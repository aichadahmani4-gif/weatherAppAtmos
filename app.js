
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const MAX_CITIES = 8;
const MAX_DAYS = 5;

// Descrizioni delle condizioni meteorologiche
export function weatherDescription(code) {
  const map = {
    0: ["Sereno", "☀️"],
    1: ["Prevalentemente sereno", "🌤️"],
    2: ["Parzialmente nuvoloso", "⛅"],
    3: ["Coperto", "☁️"],
    45: ["Nebbia", "🌫️"],
    48: ["Nebbia con brina", "🌫️"],
    51: ["Pioviggine leggera", "🌦️"],
    53: ["Pioviggine moderata", "🌦️"],
    55: ["Pioviggine intensa", "🌧️"],
    56: ["Pioviggine gelata", "🌧️"],
    57: ["Pioviggine gelata intensa", "🌧️"],
    61: ["Pioggia leggera", "🌦️"],
    63: ["Pioggia moderata", "🌧️"],
    65: ["Pioggia intensa", "🌧️"],
    66: ["Pioggia gelata", "🌧️"],
    67: ["Pioggia gelata intensa", "🌧️"],
    71: ["Neve leggera", "🌨️"],
    73: ["Neve moderata", "❄️"],
    75: ["Neve intensa", "❄️"],
    77: ["Granuli di neve", "🌨️"],
    80: ["Rovesci leggeri", "🌦️"],
    81: ["Rovesci moderati", "🌧️"],
    82: ["Rovesci violenti", "⛈️"],
    85: ["Rovesci di neve", "🌨️"],
    86: ["Rovesci di neve intensi", "❄️"],
    95: ["Temporale", "⛈️"],
    96: ["Temporale con grandine", "⛈️"],
    99: ["Temporale con grandine intensa", "⛈️"]
  };

  return map[code] || ["Condizioni non disponibili", "—"];
}

// Limita il numero di giorni di previsione
export function clampDays(value) {
  const n = Number.parseInt(value, 10);

  return Number.isFinite(n)
    ? Math.min(MAX_DAYS, Math.max(1, n))
    : 3;
}

// Formatta le date
export function formatDate(
  value,
  options = {
    weekday: "short",
    day: "2-digit",
    month: "short"
  }
) {
  const date = new Date(`${value}T12:00:00`);

  return Number.isNaN(date.getTime())
    ? "Data non disponibile"
    : new Intl.DateTimeFormat("it-IT", options).format(date);
}

// Controlla la validità dei dati meteo
export function validateForecast(data) {
  if (!data || !data.current || !data.daily) {
    throw new Error(
      "Il servizio ha restituito una risposta meteo incompleta."
    );
  }

  const requiredKeys = [
    "time",
    "weather_code",
    "temperature_2m_max",
    "temperature_2m_min",
    "relative_humidity_2m_mean",
    "precipitation_probability_max"
  ];

  for (const key of requiredKeys) {
    if (!Array.isArray(data.daily[key])) {
      throw new Error(`Dato non disponibile: ${key}.`);
    }
  }

  if (!data.daily.time.length) {
    throw new Error(
      "Nessuna previsione disponibile per questa località."
    );
  }

  return data;
}

// Richiesta HTTP con timeout e gestione degli errori
async function fetchJson(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error(
          "Troppe richieste: attendi un momento e riprova."
        );
      }

      throw new Error(
        `Il servizio ha risposto con errore ${response.status}.`
      );
    }

    const result = await response.json();

    if (result?.error) {
      throw new Error(
        result.reason || "Errore restituito dal servizio meteo."
      );
    }

    return result;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("La richiesta è scaduta. Riprova.");
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Connessione al servizio non riuscita. Verifica Internet e riprova."
      );
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Ricerca delle città tramite Open-Meteo
export async function searchCity(query) {
  const params = new URLSearchParams({
    name: query.trim(),
    count: "8",
    language: "it",
    format: "json"
  });

  const data = await fetchJson(
    `${GEOCODING_URL}?${params}`
  );

  if (!Array.isArray(data.results) || !data.results.length) {
    throw new Error(
      `Nessuna città trovata per “${query}”. Controlla il nome e riprova.`
    );
  }

  return data.results;
}

// Recupera le previsioni meteo
export async function getForecast(city, days = 5) {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code"
    ].join(","),

    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "relative_humidity_2m_mean",
      "precipitation_probability_max"
    ].join(","),

    forecast_days: String(clampDays(days)),
    timezone: "auto"
  });

  const data = await fetchJson(
    `${FORECAST_URL}?${params}`
  );

  return validateForecast(data);
}

// Protegge l'inserimento di testo nell'HTML
function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]
  );
}

// Formatta i valori numerici
function val(value, suffix = "") {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `${Math.round(Number(value))}${suffix}`;
}

// Crea l'etichetta della città
function cityLabel(city) {
  return [city.admin1, city.country]
    .filter(Boolean)
    .join(", ");
}

// Crea la scheda meteo di una città
function renderCard(entry) {
  const { city, forecast, days } = entry;

  const [desc, icon] = weatherDescription(
    forecast.current.weather_code
  );

  const daily = forecast.daily;

  const forecastCards = daily.time
    .slice(0, days)
    .map((date, index) => {
      const [dayDesc, dayIcon] = weatherDescription(
        daily.weather_code[index]
      );

      return `
        <article class="day-card">
          <div class="day-name">
            ${escapeHtml(
        formatDate(date, { weekday: "long" })
      )}
          </div>

          <div class="day-date">
            ${escapeHtml(
        formatDate(date, {
          day: "2-digit",
          month: "short"
        })
      )}
          </div>

          <div class="day-icon" aria-hidden="true">
            ${dayIcon}
          </div>

          <div class="day-condition">
            ${escapeHtml(dayDesc)}
          </div>

          <div class="day-temp">
            ${val(daily.temperature_2m_max[index], "°")}
            /
            ${val(daily.temperature_2m_min[index], "°")}
          </div>

          <div class="day-details">
            Umidità
            ${val(daily.relative_humidity_2m_mean[index], "%")}
            <br>
            Pioggia
            ${val(daily.precipitation_probability_max[index], "%")}
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <article class="city-card" data-id="${city.id}">

      <header class="city-top">
        <div>
          <h3 class="city-title">
            ${escapeHtml(city.name)}
          </h3>

          <p class="city-location">
            ${escapeHtml(cityLabel(city))}
          </p>
        </div>

        <div class="city-tools">

          <label class="days-control">
            Previsioni

            <select
              class="days-select"
              aria-label="Giorni di previsione per ${escapeHtml(city.name)}"
            >
              ${[1, 2, 3, 4, 5]
      .map(number => `
                  <option
                    value="${number}"
                    ${number === days ? "selected" : ""}
                  >
                    ${number}
                    ${number === 1 ? "giorno" : "giorni"}
                  </option>
                `)
      .join("")}
            </select>
          </label>

          <button
            class="remove-button"
            type="button"
          >
            Rimuovi ×
          </button>

        </div>
      </header>

      <div class="current-row">

        <div class="weather-icon" aria-hidden="true">
          ${icon}
        </div>

        <div>
          <div class="temperature">
            ${val(forecast.current.temperature_2m, "°")}
          </div>

          <div class="condition">
            ${escapeHtml(desc)}
            · percepita
            ${val(forecast.current.apparent_temperature, "°")}
          </div>
        </div>

        <div class="metrics">

          <div>
            <span class="metric-label">
              Umidità attuale
            </span>

            <span class="metric-value">
              ${val(forecast.current.relative_humidity_2m, "%")}
            </span>
          </div>

          <div>
            <span class="metric-label">
              Precipitazioni ora
            </span>

            <span class="metric-value">
              ${val(forecast.current.precipitation, " mm")}
            </span>
          </div>

          <div>
            <span class="metric-label">
              Ora locale
            </span>

            <span class="metric-value">
              ${escapeHtml(
        forecast.current.time?.slice(11, 16) || "—"
      )}
            </span>
          </div>

        </div>
      </div>

      <div class="forecast-area">
        <p class="forecast-label">
          Previsioni giornaliere
        </p>

        <div class="forecast-grid">
          ${forecastCards}
        </div>
      </div>

    </article>
  `;
}

// Inizializzazione dell'applicazione
function init() {
  const form = document.querySelector("#city-form");

  if (!form) return;

  const input = document.querySelector("#city-input");
  const addButton = document.querySelector("#add-city-button");

  const list = document.querySelector("#city-list");
  const empty = document.querySelector("#empty-state");

  const status = document.querySelector("#global-status");
  const suggestions = document.querySelector("#suggestions");

  const counter = document.querySelector("#city-counter");
  const resultCount = document.querySelector("#result-count");

  const cities = new Map();

  let nextId = 1;
  let searchResults = [];
  let busy = false;

  // Mostra la data corrente
  const todayLabel = document.querySelector("#today-label");

  if (todayLabel) {
    todayLabel.textContent = new Intl.DateTimeFormat(
      "it-IT",
      {
        weekday: "short",
        day: "numeric",
        month: "short"
      }
    ).format(new Date());
  }

  // Mostra un messaggio all'utente
  function message(text, type = "") {
    status.textContent = text;
    status.className = `search-feedback ${type}`.trim();
  }

  // Aggiorna il contatore delle città
  function updateCount() {
    const hasCities = cities.size > 0;

    empty.hidden = hasCities;

    counter.innerHTML = `
      ${cities.size}
      <span>/ ${MAX_CITIES} città</span>
    `;

    resultCount.textContent = String(cities.size);
  }

  // Aggiorna le schede meteo
  function render() {
    list.querySelectorAll(".city-card").forEach(
      node => node.remove()
    );

    for (const entry of cities.values()) {
      if (entry.forecast) {
        list.insertAdjacentHTML(
          "beforeend",
          renderCard(entry)
        );
      } else {
        const node = document.createElement("article");

        node.className = "city-card card-loading";
        node.dataset.id = String(entry.city.id);

        node.textContent =
          `Caricamento previsioni per ${entry.city.name}…`;

        list.append(node);
      }
    }

    updateCount();
  }

  // Controlla se una città è già presente
  function duplicate(city) {
    return [...cities.values()].some(entry =>
      Math.abs(
        entry.city.latitude - city.latitude
      ) < 0.01 &&
      Math.abs(
        entry.city.longitude - city.longitude
      ) < 0.01
    );
  }

  // Aggiunge una città selezionata
  async function addSelected(city) {
    if (cities.size >= MAX_CITIES) {
      throw new Error(
        `Hai raggiunto il limite di ${MAX_CITIES} città.`
      );
    }

    if (duplicate(city)) {
      throw new Error(
        `${city.name} è già nella tua dashboard.`
      );
    }

    const id = nextId++;

    const entry = {
      city: { ...city, id },
      days: 5,
      forecast: null
    };

    cities.set(id, entry);

    render();

    suggestions.hidden = true;
    input.value = "";

    message(
      `Caricamento del meteo per ${city.name}…`
    );

    try {
      entry.forecast = await getForecast(
        entry.city,
        entry.days
      );

      render();

      message(
        `${city.name} aggiunta correttamente.`,
        "success"
      );
    } catch (error) {
      cities.delete(id);
      render();

      throw error;
    }
  }

  // Mostra i risultati della ricerca
  function showSuggestions(results) {
    searchResults = results;

    suggestions.innerHTML = results
      .map((city, index) => `
        <button
          class="suggestion"
          type="button"
          data-index="${index}"
        >
          <span>
            <strong>
              ${escapeHtml(city.name)}
            </strong>

            <small>
              ${escapeHtml(cityLabel(city) || "Località")}
            </small>
          </span>

          <span aria-hidden="true">＋</span>
        </button>
      `)
      .join("");

    suggestions.hidden = false;
  }

  // Gestisce la ricerca di una città
  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (busy) return;

    const query = input.value.trim();

    if (query.length < 2) {
      message(
        "Scrivi almeno 2 caratteri per cercare una città.",
        "error"
      );

      input.focus();
      return;
    }

    if (cities.size >= MAX_CITIES) {
      message(
        `Puoi aggiungere al massimo ${MAX_CITIES} città.`,
        "error"
      );

      return;
    }

    busy = true;
    addButton.disabled = true;

    addButton.querySelector("span").textContent =
      "Ricerca…";

    suggestions.hidden = true;

    message("Ricerca delle località in corso…");

    try {
      const results = await searchCity(query);

      showSuggestions(results);
      message(`Trovate ${results.length} località. Seleziona quella corretta.`);
    } catch (error) {
      message(
        error.message ||
        "Errore imprevisto durante la ricerca.",
        "error"
      );
    } finally {
      busy = false;
      addButton.disabled = false;

      addButton.querySelector("span").textContent =
        "Aggiungi città";
    }
  });

  // Gestisce la selezione di un risultato
  suggestions.addEventListener("click", async event => {
    const button = event.target.closest("[data-index]");

    if (!button) return;

    const city = searchResults[
      Number(button.dataset.index)
    ];

    if (!city) return;

    suggestions.hidden = true;
    addButton.disabled = true;

    try {
      await addSelected(city);
    } catch (error) {
      message(
        error.message ||
        "Impossibile aggiungere la città.",
        "error"
      );
    } finally {
      addButton.disabled = false;
    }
  });

  // Gestisce la rimozione delle città
  list.addEventListener("click", event => {
    const button = event.target.closest(".remove-button");

    if (!button) return;

    const id = Number(
      button.closest(".city-card")?.dataset.id
    );

    if (cities.delete(id)) {
      render();
      message("Località rimossa.");
    }
  });

  // Gestisce il cambio dei giorni di previsione
  list.addEventListener("change", async event => {
    if (!event.target.matches(".days-select")) return;

    const card = event.target.closest(".city-card");

    const id = Number(card?.dataset.id);
    const entry = cities.get(id);

    if (!entry) return;

    const previous = entry.days;

    entry.days = clampDays(event.target.value);
    event.target.disabled = true;

    try {
      entry.forecast = await getForecast(
        entry.city,
        entry.days
      );

      render();
    } catch (error) {
      entry.days = previous;

      event.target.disabled = false;
      event.target.value = String(previous);

      message(error.message, "error");
    }
  });

  // Stato iniziale
  updateCount();
}

// Avvia l'applicazione quando il DOM è pronto
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}
