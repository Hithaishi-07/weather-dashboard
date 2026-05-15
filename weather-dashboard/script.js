const API_BASE = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";

async function getCoordinates(city) {
  const response = await fetch(`${GEOCODING_API}?name=${encodeURIComponent(city)}&count=5&language=en&format=json`);
  
  if (!response.ok) throw new Error("Failed to fetch location data");
  
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please try another name.");
  }
  
  // Return the first (best) match
  return data.results[0];
}

async function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
    timezone: "auto"
  });

  const response = await fetch(`${API_BASE}?${params}`);
  
  if (!response.ok) throw new Error("Weather data unavailable");
  
  return await response.json();
}

function getWeatherDescription(code) {
  const codes = {
    0: "Clear sky",
    1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
    80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
    // Add more as needed
  };
  return codes[code] || "Unknown conditions";
}

function renderWeather(data, location) {
  const current = data.current;
  
  document.getElementById("city-name").textContent = `${location.name}, ${location.country}`;
  document.getElementById("time").textContent = new Date(current.time).toLocaleString();
  
  document.getElementById("temperature").innerHTML = `${Math.round(current.temperature_2m)}°C`;
  document.getElementById("condition").textContent = getWeatherDescription(current.weather_code);
  
  document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
  document.getElementById("wind-speed").textContent = `${current.wind_speed_10m} km/h`;
  document.getElementById("feels-like").textContent = `${Math.round(current.apparent_temperature)}°C`;
  document.getElementById("precipitation").textContent = `${current.precipitation} mm`;
  
  document.getElementById("weather-info").classList.remove("hidden");
}

async function fetchAndDisplayWeather(city) {
  const loading = document.getElementById("loading");
  const errorEl = document.getElementById("error");
  const weatherInfo = document.getElementById("weather-info");

  loading.classList.remove("hidden");
  errorEl.classList.add("hidden");
  weatherInfo.classList.add("hidden");

  try {
    const location = await getCoordinates(city);
    const weatherData = await getWeather(location.latitude, location.longitude);
    renderWeather(weatherData, location);
  } catch (error) {
    console.error(error);
    errorEl.textContent = error.message || "Something went wrong. Please try again.";
    errorEl.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
  }
}

// Event Listeners
document.getElementById("search-btn").addEventListener("click", () => {
  const city = document.getElementById("city-input").value.trim();
  if (city) fetchAndDisplayWeather(city);
});

document.getElementById("city-input").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const city = e.target.value.trim();
    if (city) fetchAndDisplayWeather(city);
  }
});

// Load default city on start
window.addEventListener("load", () => {
  fetchAndDisplayWeather("Hyderabad"); // Since you're in Hyderabad
});