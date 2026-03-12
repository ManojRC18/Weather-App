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


// Notification Toaster
function showToast(message, type, duration) {
    // This is to set defaults if we don't provide
    if (!type) type = "error";
    if (duration === undefined) duration = 5000;

    let toast = document.createElement("div");
    toast.className = "toast toast-" + type;

    // different icons for different types
    let iconSvg = "";
    if (type === "error") {
        iconSvg = '<svg class="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    } else if (type === "success") {
        iconSvg = '<svg class="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    } else if (type === "warning") {
        iconSvg = '<svg class="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>';
    }

    toast.innerHTML = iconSvg +
        '<span class="toast-message">' + message + '</span>' +
        '<button class="toast-close">' +
        '<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>' +
        '</button>';

    // close button
    let closeBtn = toast.querySelector(".toast-close");
    closeBtn.addEventListener("click", function() {
        dismissToast(toast);
    });

    toastContainer.appendChild(toast);

    // auto dismiss after duration
    if (duration > 0) {
        setTimeout(function() {
            dismissToast(toast);
        }, duration);
    }
}

// remove toaster with animation
function dismissToast(toast) {
    if (!toast) return;
    if (toast.classList.contains("toast-exit")) return;
    toast.classList.add("toast-exit");
    toast.addEventListener("animationend", function() {
        toast.remove();
    });
}


// Validation
function validateCityInput() {
    let city = cityInput.value.trim();

    // check if city is empty
    if (city === "") {
        showToast("Please enter a city name to search.", "warning");
        cityInput.focus();
        return null;
    }

    // only allow letters, spaces, hyphens, commas
    let pattern = /^[a-zA-Z\s\-.,'']+$/;
    if (!pattern.test(city)) {
        showToast("Invalid city name. Please use only letters, spaces, and hyphens.", "error");
        cityInput.focus();
        return null;
    }

    // check for minimum length cox don't have any cities less than 2 char
    if (city.length < 2) {
        showToast("City name must be at least 2 characters long.", "warning");
        cityInput.focus();
        return null;
    }

    // check max length
    if (city.length > 100) {
        showToast("City name is too long. Please enter a shorter name.", "warning");
        cityInput.focus();
        return null;
    }

    return city;
}


// API call to fetch weather data

async function fetchWeatherData(query) {
    let url = baseUrl + "/forecast.json?key=" + apiKey + "&q=" + encodeURIComponent(query) + "&days=6&aqi=no&alerts=no";

