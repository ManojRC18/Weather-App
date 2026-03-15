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

    let response = await fetch(url);

    if (!response.ok) {
        // if API fails then get error message
        let errorData = null;
        try {
            errorData = await response.json();
        } catch (e) {
            // couldn't parse error response
        }

        if (response.status === 400 || (errorData && errorData.error && errorData.error.code === 1006)) {
            throw new Error('City "' + query + '" not found. Please check the spelling and try again.');
        } else if (response.status === 401 || response.status === 403) {
            throw new Error("Invalid API key. Please get a free key from weatherapi.com.");
        } else if (response.status === 429) {
            throw new Error("Too many requests. Please wait a moment and try again.");
        } else {
            throw new Error("Failed to fetch weather data. Please try again later.");
        }
    }

    let data = await response.json();
    return data;
}


// Loader functionality
function setLoading(isLoading) {
    if (isLoading) {
        loadingEl.classList.remove("hidden");
        weatherContent.classList.add("hidden");
        welcomeState.classList.add("hidden");
    } else {
        loadingEl.classList.add("hidden");
    }
}


// To display current whether for searched city 
function displayCurrentWeather(data) {
    savedWeatherData = data;

    // get location and current weather from response
    let location = data.location;
    let current = data.current;

    // show city name and country
    currentCity.textContent = location.name + ", " + location.country;

    // show todays date and time
    let now = new Date();
    let dateOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" };
    currentDate.textContent = now.toLocaleDateString("en-US", dateOptions);

    // weather icon 
    currentIcon.src = "https:" + current.condition.icon;
    currentIcon.alt = current.condition.text;

    // show temperature based on selected unit(c/F)
    if (currentUnit === "C") {
        currentTemp.textContent = Math.round(current.temp_c);
        currentUnitEl.textContent = "°C";
    } else {
        currentTemp.textContent = Math.round(current.temp_f);
        currentUnitEl.textContent = "°F";
    }

    // weather description
    currentDescription.textContent = current.condition.text;

    // show details like humidity, wind, pressure
    if (currentUnit === "C") {
        feelsLike.textContent = Math.round(current.feelslike_c) + "°C";
    } else {
        feelsLike.textContent = Math.round(current.feelslike_f) + "°F";
    }
    humidityEl.textContent = current.humidity + "%";
    windSpeed.textContent = current.wind_kph + " km/h";
    pressureEl.textContent = current.pressure_mb + " hPa";

    // we have received weather data so hide welcome message and show weather data
    weatherContent.classList.remove("hidden");
    welcomeState.classList.add("hidden");

    // change background color based on weather
    changeBackground(current.condition.text.toLowerCase());

    // check if temperature is very hot or cold
    checkExtremeTemp(current.temp_c);
}


// cards to display 5-days weaher
function displayForecast(data) {
    forecastCards.innerHTML = "";

    // skip today and show next 5 days weather
    let forecastDays = data.forecast.forecastday.slice(1, 6);

    for (let i = 0; i < forecastDays.length; i++) {
        let dayData = forecastDays[i];
        let date = new Date(dayData.date);
        let dayName = date.toLocaleDateString("en-US", { weekday: "short" });
        let dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        let iconUrl = "https:" + dayData.day.condition.icon;
        let temp = Math.round(dayData.day.avgtemp_c);
        let wind = dayData.day.maxwind_kph;
        let humid = dayData.day.avghumidity;

        // card element
        let card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML =
            '<p class="day-name">' + dayName + '</p>' +
            '<p class="date-text">' + dateStr + '</p>' +
            '<img class="forecast-icon" src="' + iconUrl + '" alt="' + dayData.day.condition.text + '">' +
            '<p class="forecast-temp">' + temp + '°C</p>' +
            '<div class="forecast-detail">' +
                '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.59 4.59A2 2 0 1111 8H2m10.59 11.41A2 2 0 1014 16H2m15.73-8.27A2.5 2.5 0 1119.5 12H2"/></svg>' +
                '<span>' + wind + ' km/h</span>' +
            '</div>' +
            '<div class="forecast-detail">' +
                '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 21a8 8 0 004-14.93V3l-4 4-4-4v3.07A8 8 0 0012 21z"/></svg>' +
                '<span>' + humid + '%</span>' +
            '</div>';

        forecastCards.appendChild(card);
    }
}


// Change the background color based on weather
function changeBackground(condition) {
    // list of all weather classes to remove first
    let allClasses = ["weather-clear", "weather-clouds", "weather-rain", "weather-drizzle",
        "weather-thunderstorm", "weather-snow", "weather-mist", "weather-haze", "weather-fog"];

    // first remove all existing weather classes
    for (let i = 0; i < allClasses.length; i++) {
        appBody.classList.remove(allClasses[i]);
    }
    bgOverlay.classList.remove("rain-overlay");

    // Then add the right class based on condition
    if (condition.includes("sunny") || condition.includes("clear")) {
        appBody.classList.add("weather-clear");
    } else if (condition.includes("cloud") || condition.includes("overcast")) {
        appBody.classList.add("weather-clouds");
    } else if (condition.includes("rain") || condition.includes("drizzle") || condition.includes("shower")) {
        appBody.classList.add("weather-rain");
        bgOverlay.classList.add("rain-overlay");
    } else if (condition.includes("thunder")) {
        appBody.classList.add("weather-thunderstorm");
        bgOverlay.classList.add("rain-overlay");
    } else if (condition.includes("snow") || condition.includes("sleet") || condition.includes("blizzard") || condition.includes("ice")) {
        appBody.classList.add("weather-snow");
    } else if (condition.includes("mist") || condition.includes("fog") || condition.includes("haze")) {
        appBody.classList.add("weather-mist");
    }
}


// Warning for extreme temp

function checkExtremeTemp(tempInCelsius) {
    // hide the alert
    extremeAlert.classList.add("hidden");

    let unitLabel = (currentUnit === "C") ? "°C" : "°F";
    let showTemp = tempInCelsius;
    if (currentUnit === "F") {
        showTemp = Math.round(tempInCelsius * 9 / 5 + 32);
    } else {
        showTemp = Math.round(tempInCelsius);
    }

    // show warning if temp is above 40 or below -10
    if (tempInCelsius >= 40) {
        extremeAlertText.textContent = "⚠ Extreme Heat Warning! Current temperature is " + showTemp + unitLabel + ". Stay hydrated and avoid prolonged outdoor exposure.";
        extremeAlert.classList.remove("hidden");
    } else if (tempInCelsius <= -10) {
        extremeAlertText.textContent = "❄ Extreme Cold Warning! Current temperature is " + showTemp + unitLabel + ". Bundle up and limit time outdoors.";
        extremeAlert.classList.remove("hidden");
    }
}



// Get the recently searched cities from loacl storage
function getRecentCities() {
    let stored = localStorage.getItem("skyscope_recent_cities");
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            return [];
        }
    }
    return [];
}

function saveRecentCity(cityName) {
    let cities = getRecentCities();

    // filter the city if it is already there
    let filtered = [];
    for (let i = 0; i < cities.length; i++) {
        if (cities[i].toLowerCase() !== cityName.toLowerCase()) {
            filtered.push(cities[i]);
        }
    }
    cities = filtered;

    // add new city at the beginning
    cities.unshift(cityName);

    // keep only last 5
    if (cities.length > 5) {
        cities = cities.slice(0, 5);
    }

    localStorage.setItem("skyscope_recent_cities", JSON.stringify(cities));
}

function renderRecentDropdown() {
    let cities = getRecentCities();
    recentList.innerHTML = "";

    if (cities.length === 0) {
        recentDropdown.classList.add("hidden");
        return;
    }

    for (let i = 0; i < cities.length; i++) {
        let li = document.createElement("li");
        li.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' +
            '<span>' + cities[i] + '</span>';

        // Get the correct city(closures)
        (function(city) {
            li.addEventListener("click", function() {
                cityInput.value = city;
                recentDropdown.classList.add("hidden");
                handleSearch();
            });
        })(cities[i]);

        recentList.appendChild(li);
    }
}

function showRecentDropdown() {
    let cities = getRecentCities();
    if (cities.length === 0) return;

    renderRecentDropdown();
    recentDropdown.classList.remove("hidden");
}

function hideRecentDropdown() {
    // To delay click
    setTimeout(function() {
        recentDropdown.classList.add("hidden");
    }, 200);
}


// Temperature toggle functionality
function toggleUnit() {
    if (currentUnit === "C") {
        currentUnit = "F";
        unitSlider.style.left = "calc(50% - 2px)";
        unitC.classList.remove("text-gray-900");
        unitC.classList.add("text-white/60");
        unitF.classList.remove("text-white/60");
        unitF.classList.add("text-gray-900");
    } else {
        currentUnit = "C";
        unitSlider.style.left = "2px";
        unitF.classList.remove("text-gray-900");
        unitF.classList.add("text-white/60");
        unitC.classList.remove("text-white/60");
        unitC.classList.add("text-gray-900");
    }

    // Now update the displayed temperature
    if (savedWeatherData) {
        updateTodayTemp();
    }
}

// update just todays temp without calling API again
function updateTodayTemp() {
    if (!savedWeatherData) return;

    let current = savedWeatherData.current;

    if (currentUnit === "F") {
        currentTemp.textContent = Math.round(current.temp_f);
        currentUnitEl.textContent = "°F";
        feelsLike.textContent = Math.round(current.feelslike_f) + "°F";
    } else {
        currentTemp.textContent = Math.round(current.temp_c);
        currentUnitEl.textContent = "°C";
        feelsLike.textContent = Math.round(current.feelslike_c) + "°C";
    }

    // also update the extreme temp alert
    checkExtremeTemp(current.temp_c);
}


// Search functionality
async function handleSearch() {
    let city = validateCityInput();
    if (!city) return;

    setLoading(true);
    extremeAlert.classList.add("hidden");

    try {
        let data = await fetchWeatherData(city);

        displayCurrentWeather(data);
        displayForecast(data);

        // save to recent searches
        saveRecentCity(data.location.name + ", " + data.location.country);

        showToast("Weather loaded for " + data.location.name, "success", 3000);
    } catch (error) {
        showToast(error.message, "error");
        if (!savedWeatherData) {
            welcomeState.classList.remove("hidden");
        }
    } finally {
        setLoading(false);
    }
}


// Get wheather Functionality
async function handleGeolocation() {
    if (!navigator.geolocation) {
        showToast("Geolocation is not supported by your browser.", "error");
        return;
    }

    setLoading(true);
    extremeAlert.classList.add("hidden");

    try {
        // get users loaction
        let position = await new Promise(function(resolve, reject) {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000
            });
        });

        let lat = position.coords.latitude;
        let lon = position.coords.longitude;

        // fetch weather using coordinates
        let data = await fetchWeatherData(lat + "," + lon);

        displayCurrentWeather(data);
        displayForecast(data);

        saveRecentCity(data.location.name + ", " + data.location.country);
        showToast("Weather loaded for your location: " + data.location.name, "success", 3000);

    } catch (error) {
        // handle geolocation errors
        if (error.code === 1) {
            showToast("Location access denied. Please allow location permission in your browser settings.", "error");
        } else if (error.code === 2) {
            showToast("Unable to determine your location. Please try searching by city name.", "error");
        } else if (error.code === 3) {
            showToast("Location request timed out. Please try again.", "error");
        } else {
            showToast(error.message || "Failed to get location weather.", "error");
        }

        if (!savedWeatherData) {
            welcomeState.classList.remove("hidden");
        }
    } finally {
        setLoading(false);
    }
}


// Event listeners
searchBtn.addEventListener("click", handleSearch);

// enter key to search
cityInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        recentDropdown.classList.add("hidden");
        handleSearch();
    }
    if (e.key === "Escape") {
        recentDropdown.classList.add("hidden");
    }
});

// show/hide clear button when typing
cityInput.addEventListener("input", function() {
    if (cityInput.value.trim() === "") {
        clearInputBtn.classList.add("hidden");
    } else {
        clearInputBtn.classList.remove("hidden");
    }
});

// clear input
clearInputBtn.addEventListener("click", function() {
    cityInput.value = "";
    clearInputBtn.classList.add("hidden");
    cityInput.focus();
});

// show recent cities when input is focused
cityInput.addEventListener("focus", showRecentDropdown);
cityInput.addEventListener("blur", hideRecentDropdown);

// current location button
locationBtn.addEventListener("click", handleGeolocation);

// unit toggle button
unitToggle.addEventListener("click", toggleUnit);

// close extreme alert banner
closeAlertBtn.addEventListener("click", function() {
    extremeAlert.classList.add("hidden");
});

// close dropdown when clicking outside
document.addEventListener("click", function(e) {
    if (!e.target.closest("#city-input") && !e.target.closest("#recent-dropdown")) {
        recentDropdown.classList.add("hidden");
    }
});
