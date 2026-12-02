import { useState } from "react";
import SearchBar from "./components/SearchBar";
import {
  getCityForecast,
  getOutfitTip,
  weatherIcon,
  type CityForecast,
} from "./weather";
import "./App.css";

function formatHour(localTime: string): string {
  const hour = Number(localTime.slice(11, 13));
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 || 12} ${suffix}`;
}

function App() {
  const [forecast, setForecast] = useState<CityForecast | null>(null);
  const [selectedHour, setSelectedHour] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (city: string) => {
    setLoading(true);
    setError("");

    try {
      const result = await getCityForecast(city);
      setForecast(result);
      setSelectedHour(0);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

  const selected = forecast?.hours[selectedHour];
  const outfit = selected ? getOutfitTip(selected) : null;

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="/">
          outside<span>.</span>
        </a>
        <p>Weather, with a little outfit advice.</p>
      </header>

      <section className="intro">
        <p className="eyebrow">A forecast for your plans</p>
        <h1>What’s it like <em>outside?</em></h1>
        <p>Search a city, choose when you’re heading out, and dress for that hour.</p>
      </section>

      <section className="search-panel" aria-label="Search weather">
        <SearchBar onSearch={handleSearch} />
        {loading && <p className="message">Checking the forecast…</p>}
        {error && <p className="message error" role="alert">{error}</p>}
      </section>

      {forecast && (
        <>
          <section className="current-weather">
            <div>
              <p className="place">{forecast.place}</p>
              <p className="current-condition">
                Right now: {forecast.currentFeelsLike}°C feels like
              </p>
            </div>
            <div className="current-temperature">
              {forecast.currentTemperature}°C
              <span>{weatherIcon(forecast.currentCode)}</span>
            </div>
          </section>

          <section className="hourly-section">
            <p className="eyebrow">Pick the time you’re going out</p>
            <div className="hourly-list">
              {forecast.hours.map((hour, index) => (
                <button
                  className={`hour-card ${selectedHour === index ? "selected" : ""}`}
                  key={hour.time}
                  onClick={() => setSelectedHour(index)}
                  aria-pressed={selectedHour === index}
                >
                  <span>{index === 0 ? "Now" : formatHour(hour.time)}</span>
                  <span className="hour-icon">{weatherIcon(hour.code)}</span>
                  <strong>{hour.temperature}°</strong>
                  <small>feels {hour.feelsLike}°</small>
                  {hour.rainChance >= 20 && (
                    <small className="rain-chance">{hour.rainChance}% rain</small>
                  )}
                </button>
              ))}
            </div>
          </section>

          {selected && outfit && (
            <section className="outfit-panel">
              <div>
                <p className="eyebrow">For {formatHour(selected.time)}</p>
                <h2>{outfit.title}</h2>
                <p className="feels-line">
                  It’ll feel like {selected.feelsLike}°C, with {selected.wind} km/h wind.
                </p>
              </div>

              <ul>
                {outfit.items.map((item) => <li key={item}>{item}</li>)}
              </ul>

              <p className="weather-note">{outfit.note}</p>
            </section>
          )}
        </>
      )}

      <footer>Weather data by Open-Meteo</footer>
    </main>
  );
}

export default App;