
function getWeatherInfo(code) {
  if (code === 0) return { icon: "☀️", text: "Clear sky" };
  if (code <= 2) return { icon: "⛅", text: "Partly cloudy" };
  if (code === 3) return { icon: "☁️", text: "Overcast" };
  if (code <= 48) return { icon: "🌫️", text: "Foggy" };
  if (code <= 57) return { icon: "🌦️", text: "Drizzle" };
  if (code <= 67) return { icon: "🌧️", text: "Rain" };
  if (code <= 77) return { icon: "❄️", text: "Snow" };
  if (code <= 82) return { icon: "🌧️", text: "Rain showers" };
  if (code <= 86) return { icon: "🌨️", text: "Snow showers" };
  return { icon: "⛈️", text: "Thunderstorm" };
}

// ---------- Get elements from the page ----------
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

// ---------- Main function ----------
async function getWeather(cityName) {
  try {
    message.textContent = "Loading...";

    // STEP 1: City name -> latitude & longitude (Geocoding API)
    const geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
      encodeURIComponent(cityName);
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    if (!geoData.results) {
      message.textContent = "City not found. Try another name.";
      return;
    }

    const place = geoData.results[0];

    // STEP 2: Latitude & longitude -> weather (Forecast API)
    const weatherUrl =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max" +
      "&timezone=auto";
    const weatherResponse = await fetch(weatherUrl);
    const data = await weatherResponse.json();

    // STEP 3: Show the data on the page
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);

    document.getElementById("city").textContent = place.name;
    document.getElementById("date").textContent = new Date().toLocaleDateString(
      "en-IN",
      { weekday: "long", day: "numeric", month: "long" }
    );
    document.getElementById("icon").textContent = info.icon;
    document.getElementById("temp").textContent =
      Math.round(current.temperature_2m) + "°C";
    document.getElementById("condition").textContent = info.text;
    document.getElementById("humidity").textContent =
      current.relative_humidity_2m + "%";
    document.getElementById("wind").textContent =
      current.wind_speed_10m + " km/h";
    document.getElementById("pressure").textContent =
      Math.round(current.surface_pressure) + " hPa";

    // Forecast for the next 3 days (index 1, 2, 3; index 0 is today)
    const forecastBox = document.getElementById("forecast");
    forecastBox.innerHTML = "";

    for (let i = 1; i <= 5; i++) {
      const dayName = new Date(data.daily.time[i]).toLocaleDateString("en-IN", {
        weekday: "short",
      });
      const dayInfo = getWeatherInfo(data.daily.weather_code[i]);
      const maxTemp = Math.round(data.daily.temperature_2m_max[i]);

      forecastBox.innerHTML +=
        '<div class="forecast-day">' +
        "<p>" + dayName + "</p>" +
        '<p class="forecast-icon">' + dayInfo.icon + "</p>" +
        "<p>" + maxTemp + "°C</p>" +
        "</div>";
    }

    message.textContent = "";
  } catch (error) {
    message.textContent = "Something went wrong. Check your internet.";
    console.log(error);
  }
}

// ---------- Events ----------
searchBtn.addEventListener("click", function () {
  const city = cityInput.value.trim();
  if (city !== "") getWeather(city);
});

// Press Enter inside the input to search
cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") searchBtn.click();
});

// Load a default city when the page opens
getWeather("Bhopal");
getWeather("Delhi");
getWeather("Rewa");