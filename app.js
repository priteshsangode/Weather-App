
// Select HTML elements
const startBtn = document.querySelector(".start");
const homeBtn = document.querySelector(".homeBtn");
const searchIcon = document.getElementById("searchIcon");
const inputField = document.getElementById("inputfield");

const mainBox1 = document.querySelector(".mainBox1");
const mainBox2 = document.querySelector(".mainBox2");
const mainBox3 = document.querySelector(".mainBox3");

// Start button
startBtn.addEventListener("click", () => {
    mainBox1.classList.add("inactive");
    mainBox2.classList.remove("inactive");
});

// Home button
homeBtn.addEventListener("click", () => {
    mainBox3.classList.add("inactive");
    mainBox1.classList.remove("inactive");
    inputField.value = "";
});

// Search button click
searchIcon.addEventListener("click", getWeather);

// Search using Enter key
inputField.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Show error screen
function showError(message) {
    mainBox1.classList.add("inactive");
    mainBox2.classList.add("inactive");
    mainBox3.classList.remove("inactive");

    document.querySelector(".mainBox3 h1").innerText = "404";
    document.querySelector(".mainBox3 p").innerText =
        "Oops! City Not Found";

    document.getElementById("info").innerText = message;
}

// Get weather information
async function getWeather() {

    const city = inputField.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    try {

        // STEP 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city");
        }

        const geoData = await geoResponse.json();

        // Check whether city exists
        if (!geoData.results || geoData.results.length === 0) {
            showError("Please enter a valid city name.");
            return;
        }

        // Get latitude and longitude
        const latitude = geoData.results[0].latitude;
        const longitude = geoData.results[0].longitude;

        const cityName = geoData.results[0].name;
        const country = geoData.results[0].country;

        // STEP 2: Get weather data
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather");
        }

        const weatherData = await weatherResponse.json();

        // CONSOLE DATA
        console.log("Weather API Data:", weatherData);
        console.log("Current Weather:", weatherData.current);
        console.log("Temperature:", weatherData.current.temperature_2m);
        console.log("Humidity:", weatherData.current.relative_humidity_2m);
        console.log("Wind Speed:", weatherData.current.wind_speed_10m);

        const current = weatherData.current;

        // STEP 3: Display weather details
        document.getElementById("city").innerText =
            `${cityName}, ${country}`;

        document.getElementById("temp").innerText =
            `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("windSpeed").innerText =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("humidityper").innerText =
            `${current.relative_humidity_2m}%`;

        // STEP 4: Weather condition and icon
        const weatherCode = current.weather_code;

        const isDay = current.is_day;

        let description = "";
        let icon = "";

        if (weatherCode === 0) {
        description = "Clear Sky";
        icon = isDay ? "./images/clear-day.svg" : "./images/clear-night.svg";
        }
        else if ([1, 2, 3].includes(weatherCode)) {
            description = "Cloudy";
            icon = isDay ? "./images/cloudy.svg" : "./images/partly-cloudy-night.svg";
        }
       else if ([45, 48].includes(weatherCode)) {
       description = "Foggy";
       icon = "./images/mist.svg";
       }
       else if ([51, 53, 55, 56, 57].includes(weatherCode)) {
       description = "Drizzle";
       icon = isDay ? "./images/partly-cloudy-day-drizzle.svg" : "./images/partly-cloudy-night-drizzle.svg";
       }
       else if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) {
       description = "Rainy";
       icon = "./images/rain.svg";
       }
       else if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
       description = "Snow";
       icon = "./images/snow.svg";
       }
       else if ([95, 96, 99].includes(weatherCode)) {
       description = "Thunderstorm";
       icon = "./images/thunderstorms.svg";
       }
       else {
       description = "Weather Unavailable";
       icon = "./images/clear-day.svg";
       }

        document.getElementById("desc").innerText = description;

        document.getElementById("icon").src = `/images/${icon}`;


        // STEP 5: Show weather screen
        mainBox1.classList.add("inactive");
        mainBox3.classList.add("inactive");
        mainBox2.classList.remove("inactive");

    }
    catch (error) {

        console.log(error);

        showError(
            "Unable to connect to weather service. Please try again."
        );
    }
}
