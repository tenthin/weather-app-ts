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

interface OpenWeatherLocation {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

type GeocodingResponse = OpenWeatherLocation[];

interface OpenWeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface OpenWeatherCurrentResponse {
  main: {
    temp: number;
    feels_like: number;
  };
  weather: OpenWeatherCondition[];
}

interface OpenWeatherForecastEntry {
  dt: number;
  dt_txt: string;
  main: {
    temp: number;
    feels_like: number;
  };
  weather: OpenWeatherCondition[];
  wind: {
    speed: number;
  };
  pop: number;
}

interface OpenWeatherForecastResponse {
  list: OpenWeatherForecastEntry[];
  city: {
    name: string;
    country: string;
    timezone: number;
  };
}