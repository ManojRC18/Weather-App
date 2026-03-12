// Initialize API key and base url
let apiKey = "6970bfa2558f4bceaec155012261603";
let baseUrl = "https://api.weatherapi.com/v1";

let currentUnit = "C";
let savedWeatherData = null;

// DOM Elements
let cityInput = document.getElementById("city-input");
let searchBtn = document.getElementById("search-btn");
let locationBtn = document.getElementById("location-btn");
let clearInputBtn = document.getElementById("clear-input-btn");
let unitToggle = document.getElementById("unit-toggle");
let unitSlider = document.getElementById("unit-slider");
let unitC = document.getElementById("unit-c");
let unitF = document.getElementById("unit-f");
let loadingEl = document.getElementById("loading");
let weatherContent = document.getElementById("weather-content");
let welcomeState = document.getElementById("welcome-state");
let recentDropdown = document.getElementById("recent-dropdown");
let recentList = document.getElementById("recent-list");
let toastContainer = document.getElementById("toast-container");
let extremeAlert = document.getElementById("extreme-alert");
let extremeAlertText = document.getElementById("extreme-alert-text");
let closeAlertBtn = document.getElementById("close-alert");
let appBody = document.getElementById("app-body");
let bgOverlay = document.getElementById("bg-overlay");

// DOM Elments for current weather 
let currentCity = document.getElementById("current-city");
let currentDate = document.getElementById("current-date");
let currentIcon = document.getElementById("current-icon");
let currentTemp = document.getElementById("current-temp");
let currentUnitEl = document.getElementById("current-unit");
let currentDescription = document.getElementById("current-description");
let feelsLike = document.getElementById("feels-like");
let humidityEl = document.getElementById("humidity");
let windSpeed = document.getElementById("wind-speed");
let pressureEl = document.getElementById("pressure");
let forecastCards = document.getElementById("forecast-cards");

