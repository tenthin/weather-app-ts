export interface ForecastHour {
  time: string;
  temperature: number;
  feelsLike: number;
  rainChance: number;
  wind: number;
  code: number;
}

export interface CityForecast {
  place: string;
  currentTemperature: number;
  currentFeelsLike: number;
  currentCode: number;
  hours: ForecastHour[];
}

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    wind_speed_10m: number[];
    weather_code: number[];
  };
}

export async function getCityForecast(city: string): Promise<CityForecast> {
  const searchParams = new URLSearchParams({
    name: city,
    count: "1",
    language: "en",
    format: "json",
  });

  const searchResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${searchParams}`,
  );

  if (!searchResponse.ok) {
    throw new Error("Could not search for that city.");
  }

  const searchData = (await searchResponse.json()) as GeocodingResponse;
  const location = searchData.results?.[0];

  if (!location) {
    throw new Error(`Could not find "${city}". Try another city name.`);
  }

  const forecastParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,apparent_temperature,weather_code",
    hourly:
      "temperature_2m,apparent_temperature,precipitation_probability,wind_speed_10m,weather_code",
    forecast_hours: "24",
    timezone: "auto",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
  });

  const forecastResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?${forecastParams}`,
  );

  if (!forecastResponse.ok) {
    throw new Error("Could not load the weather forecast.");
  }

  const data = (await forecastResponse.json()) as ForecastResponse;

  // API timestamps use the searched location's local time.
  // Start with the current hour, then show the next eight hours.
  const currentHour = data.current.time.slice(0, 13);
  const startIndex = data.hourly.time.findIndex(
    (time) => time >= currentHour,
  );
  const firstHour = startIndex === -1 ? 0 : startIndex;

  const hours = data.hourly.time
    .slice(firstHour, firstHour + 8)
    .map((time, offset) => {
      const index = firstHour + offset;

      return {
        time,
        temperature: Math.round(data.hourly.temperature_2m[index]),
        feelsLike: Math.round(data.hourly.apparent_temperature[index]),
        rainChance: data.hourly.precipitation_probability[index],
        wind: Math.round(data.hourly.wind_speed_10m[index]),
        code: data.hourly.weather_code[index],
      };
    });

  return {
    place: `${location.name}, ${location.country}`,
    currentTemperature: Math.round(data.current.temperature_2m),
    currentFeelsLike: Math.round(data.current.apparent_temperature),
    currentCode: data.current.weather_code,
    hours,
  };
}

export function weatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  if (code <= 86) return "🌨️";
  return "⛈️";
}

export function getOutfitTip(hour: ForecastHour): {
  title: string;
  items: string[];
  note: string;
} {
  const temperature = hour.feelsLike;

  let title: string;
  let items: string[];

  if (temperature <= -10) {
    title = "Bundle up";
    items = ["Thermal base layer", "Insulated winter coat", "Warm hat and gloves"];
  } else if (temperature <= 0) {
    title = "Dress for the cold";
    items = ["Warm layers", "Winter coat", "Hat and gloves"];
  } else if (temperature <= 10) {
    title = "Bring a warm layer";
    items = ["Long-sleeve top", "Everyday jacket", "Closed-toe shoes"];
  } else if (temperature <= 18) {
    title = "A light layer should do";
    items = ["Comfortable top", "Light jacket or sweater", "Walkable shoes"];
  } else {
    title = "Keep it light";
    items = ["Breathable clothes", "Comfortable shoes", "Water if you’ll be out awhile"];
  }

  const notes: string[] = [];

  if (hour.wind >= 25) {
    notes.push("It’s windy, so a wind-resistant jacket may help.");
  }

  if (hour.rainChance >= 40) {
    notes.push(`There’s a ${hour.rainChance}% chance of precipitation; consider a rain layer.`);
  }

  return {
    title,
    items,
    note: notes.join(" ") || "Tip: dress for the feels-like temperature.",
  };
}