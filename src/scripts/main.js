'use strict';

const weatherCodeMap = {
  0: {
    label: 'Clear sky', icon: '☀️',
  },
  1: {
    label: 'Mainly clear', icon: '🌤️',
  },
  2: {
    label: 'Partly cloudy', icon: '⛅',
  },
  3: {
    label: 'Overcast', icon: '☁️',
  },
  45: {
    label: 'Fog', icon: '🌫️',
  },
  48: {
    label: 'Rime fog', icon: '🌫️',
  },
  51: {
    label: 'Light drizzle', icon: '🌦️',
  },
  53: {
    label: 'Drizzle', icon: '🌦️',
  },
  55: {
    label: 'Dense drizzle', icon: '🌧️',
  },
  56: {
    label: 'Freezing drizzle', icon: '🌨️',
  },
  57: {
    label: 'Freezing drizzle', icon: '🌨️',
  },
  61: {
    label: 'Slight rain', icon: '🌦️',
  },
  63: {
    label: 'Rain', icon: '🌧️',
  },
  65: {
    label: 'Heavy rain', icon: '🌧️',
  },
  66: {
    label: 'Freezing rain', icon: '🌨️',
  },
  67: {
    label: 'Freezing rain', icon: '🌨️',
  },
  71: {
    label: 'Slight snow', icon: '🌨️',
  },
  73: {
    label: 'Snow', icon: '🌨️',
  },
  75: {
    label: 'Heavy snow', icon: '❄️',
  },
  77: {
    label: 'Snow grains', icon: '❄️',
  },
  80: {
    label: 'Rain showers', icon: '🌦️',
  },
  81: {
    label: 'Rain showers', icon: '🌧️',
  },
  82: {
    label: 'Violent rain', icon: '⛈️',
  },
  85: {
    label: 'Snow showers', icon: '🌨️',
  },
  86: {
    label: 'Snow showers', icon: '🌨️',
  },
  95: {
    label: 'Thunderstorm', icon: '⛈️',
  },
  96: {
    label: 'Thunderstorm with hail', icon: '⛈️',
  },
  99: {
    label: 'Thunderstorm with hail', icon: '⛈️',
  },
};

const elements = {
  form: document.querySelector('#weatherForm'),
  cityInput: document.querySelector('#cityInput'),
  locationButton: document.querySelector('#locationButton'),
  statusMessage: document.querySelector('#statusMessage'),
  weatherCard: document.querySelector('#weatherCard'),
  cityName: document.querySelector('#cityName'),
  weatherDescription: document.querySelector('#weatherDescription'),
  weatherIcon: document.querySelector('#weatherIcon'),
  temperatureValue: document.querySelector('#temperatureValue'),
  feelsLikeValue: document.querySelector('#feelsLikeValue'),
  humidityValue: document.querySelector('#humidityValue'),
  windValue: document.querySelector('#windValue'),
};

function setLoading(isLoading) {
  const submitButton = elements.form.querySelector('button[type="submit"]');

  submitButton.disabled = isLoading;
  elements.locationButton.disabled = isLoading;
}

function setStatus(message) {
  elements.statusMessage.textContent = message;
}

function hideWeatherCard() {
  elements.weatherCard.classList.add('weather__card--hidden');
}

function getWeatherInfo(weatherCode) {
  return weatherCodeMap[weatherCode] || {
    label: 'Unknown weather', icon: '🌍',
  };
}

function getErrorMessage(error) {
  if (!(error instanceof Error)) {
    return 'Unexpected error. Please try again.';
  }

  if (error.message === 'Failed to fetch') {
    return 'Network error. Please try again.';
  }

  return error.message;
}

async function fetchJson(url, errorMessage) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json();
}

async function getForecast(latitude, longitude) {
  const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
  const currentWeatherParams = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'weather_code',
    'wind_speed_10m',
  ].join(',');

  weatherUrl.searchParams.set('latitude', latitude);
  weatherUrl.searchParams.set('longitude', longitude);

  weatherUrl.searchParams.set(
    'current',
    currentWeatherParams,
  );
  weatherUrl.searchParams.set('timezone', 'auto');

  return fetchJson(weatherUrl, 'Unable to load weather forecast right now.');
}

async function getCityByName(cityName) {
  const geocodingUrl
    = new URL('https://geocoding-api.open-meteo.com/v1/search');

  geocodingUrl.searchParams.set('name', cityName);
  geocodingUrl.searchParams.set('count', '1');
  geocodingUrl.searchParams.set('language', 'en');
  geocodingUrl.searchParams.set('format', 'json');

  const geocodingData = await fetchJson(
    geocodingUrl,
    'Unable to search city right now.',
  );

  if (!geocodingData.results || geocodingData.results.length === 0) {
    throw new Error('City not found. Try another name.');
  }

  return geocodingData.results[0];
}

async function getCityByCoordinates(latitude, longitude) {
  const reverseGeocodingUrl
    = new URL('https://geocoding-api.open-meteo.com/v1/reverse');

  reverseGeocodingUrl.searchParams.set('latitude', latitude);
  reverseGeocodingUrl.searchParams.set('longitude', longitude);
  reverseGeocodingUrl.searchParams.set('language', 'en');
  reverseGeocodingUrl.searchParams.set('format', 'json');

  const geocodingData = await fetchJson(
    reverseGeocodingUrl,
    'Unable to detect your city.',
  );

  if (!geocodingData.results || geocodingData.results.length === 0) {
    return null;
  }

  return geocodingData.results[0];
}

function renderWeather(cityLabel, currentWeather) {
  const weatherInfo = getWeatherInfo(currentWeather.weather_code);

  elements.cityName.textContent = cityLabel;
  elements.weatherDescription.textContent = weatherInfo.label;
  elements.weatherIcon.textContent = weatherInfo.icon;

  elements.temperatureValue.textContent
    = Math.round(currentWeather.temperature_2m);

  elements.feelsLikeValue.textContent
    = `${Math.round(currentWeather.apparent_temperature)} °C`;

  elements.humidityValue.textContent
    = `${currentWeather.relative_humidity_2m}%`;

  elements.windValue.textContent
    = `${Math.round(currentWeather.wind_speed_10m)} km/h`;
  elements.weatherCard.classList.remove('weather__card--hidden');
}

async function loadWeatherByCity(cityName) {
  const city = await getCityByName(cityName);
  const forecast = await getForecast(city.latitude, city.longitude);
  const country = city.country ? `, ${city.country}` : '';
  const displayName = `${city.name}${country}`;

  renderWeather(displayName, forecast.current);
}

async function loadWeatherByCoordinates(latitude, longitude) {
  const [city, forecast] = await Promise.all([
    getCityByCoordinates(latitude, longitude),
    getForecast(latitude, longitude),
  ]);
  const cityName = city ? city.name : 'Your location';
  const country = city && city.country ? `, ${city.country}` : '';

  renderWeather(`${cityName}${country}`, forecast.current);
}

async function handleCitySearch(cityName) {
  try {
    setLoading(true);
    setStatus('Loading weather...');
    await loadWeatherByCity(cityName);
    setStatus('Updated just now.');
  } catch (error) {
    hideWeatherCard();
    setStatus(getErrorMessage(error));
  } finally {
    setLoading(false);
  }
}

elements.form.addEventListener('submit', event => {
  event.preventDefault();

  const cityName = elements.cityInput.value.trim();

  if (!cityName) {
    setStatus('Please type a city name.');

    return;
  }

  handleCitySearch(cityName);
});

elements.locationButton.addEventListener('click', () => {
  if (!navigator.geolocation) {
    setStatus('Geolocation is not supported by your browser.');

    return;
  }

  setLoading(true);
  setStatus('Detecting your location...');

  navigator.geolocation.getCurrentPosition(
    async position => {
      try {
        await loadWeatherByCoordinates(
          position.coords.latitude,
          position.coords.longitude,
        );
        setStatus('Weather based on your location is ready.');
      } catch (error) {
        hideWeatherCard();
        setStatus(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    },
    geolocationError => {
      setLoading(false);
      setStatus(`Location access denied: ${geolocationError.message}`);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
    },
  );
});

handleCitySearch('Kyiv');
