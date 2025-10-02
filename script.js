const API_KEY = "a4ae321b6c541ada84c142f5678703e7"; // Replace with OpenWeatherMap API key

const cityEl = document.getElementById("city");
const descriptionEl = document.getElementById("description");
const temperatureEl = document.getElementById("temperature");
const iconEl = document.getElementById("weather-icon");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const sunriseEl = document.getElementById("sunrise");
const sunsetEl = document.getElementById("sunset");

const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityInput = document.getElementById("cityInput");

let forecastChart;

// Fetch weather
async function fetchWeather(city) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    if (data.cod !== 200) {
      cityEl.textContent = "City not found";
      return;
    }
    updateWeather(data);
    fetchHourly(data.coord.lat, data.coord.lon);
  } catch (error) {
    console.error("Error fetching weather:", error);
  }
}

// Update UI
function updateWeather(data) {
  cityEl.textContent = data.name;
  descriptionEl.textContent = data.weather[0].description;
  temperatureEl.textContent = Math.round(data.main.temp);
  iconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  humidityEl.textContent = data.main.humidity;
  windEl.textContent = data.wind.speed;

  const sunrise = new Date(data.sys.sunrise * 1000);
  const sunset = new Date(data.sys.sunset * 1000);
  sunriseEl.textContent = sunrise.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  sunsetEl.textContent = sunset.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  
  applyThemeByTime(sunrise, sunset);
  generateTravelRecommendations(data);
}

// Fetch hourly forecast
async function fetchHourly(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    renderChart(data.list);
  } catch (error) {
    console.error("Error fetching hourly forecast:", error);
  }
}

// Render graph with Chart.js
function renderChart(list) {
  const hours = [];
  const temps = [];

  list.slice(0, 8).forEach(item => {
    const time = new Date(item.dt * 1000).getHours();
    const temp = Math.round(item.main.temp);
    hours.push(time + ":00");
    temps.push(temp);
  });

  const ctx = document.getElementById("forecastChart").getContext("2d");

  if (forecastChart) forecastChart.destroy();

  forecastChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: hours,
      datasets: [{
        label: "Temperature (°C)",
        data: temps,
        borderColor: "#00c6ff",
        backgroundColor: "rgba(0,198,255,0.2)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#ffffffff",
        pointBorderColor: "#00c6ff",
        pointRadius: 5
        
      }]
      
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#0d0d0dff" }, grid: { color: "rgba(255,255,255,0.2)" } },
        y: { ticks: { color: "#0b0b0bff" }, grid: { color: "rgba(255,255,255,0.2)" } }
      }
    }
  });
}

// Events
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

locationBtn.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition((pos) => {
    fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
  });
});

async function fetchWeatherByCoords(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    updateWeather(data);
    fetchHourly(lat, lon);
  } catch (error) {
    console.error("Error fetching location weather:", error);
  }
}

// Travel Planning Logic
function generateTravelRecommendations(data) {
  console.log('Generating recommendations for:', data);
  const temp = data.main.temp;
  const condition = data.weather[0].main.toLowerCase();
  const description = data.weather[0].description;
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;
  const visibility = data.visibility ? data.visibility / 1000 : 10;
  
  const recommendations = [];
  console.log('Weather data:', { temp, condition, humidity, windSpeed });
  
  // Temperature-based recommendations
  if (temp >= 35) {
    recommendations.push({
      type: 'dangerous',
      icon: '🌡️',
      title: 'Extreme Heat Warning',
      description: 'Stay indoors during peak hours (11 AM - 4 PM). If going out, carry water, wear light colors, and seek shade frequently.'
    });
  } else if (temp >= 30) {
    recommendations.push({
      type: 'poor',
      icon: '☀️',
      title: 'Hot Weather',
      description: 'Good for swimming or indoor activities. Avoid strenuous outdoor activities. Stay hydrated and use sunscreen.'
    });
  } else if (temp >= 20 && temp < 30) {
    recommendations.push({
      type: 'excellent',
      icon: '🌤️',
      title: 'Perfect Weather',
      description: 'Ideal for all outdoor activities! Great for hiking, picnics, sightseeing, and sports. Pack light layers.'
    });
  } else if (temp >= 10 && temp < 20) {
    recommendations.push({
      type: 'good',
      icon: '🧥',
      title: 'Cool Weather',
      description: 'Good for walking and outdoor exploration. Bring a light jacket or sweater. Perfect for city tours.'
    });
  } else if (temp < 10) {
    recommendations.push({
      type: 'fair',
      icon: '🥶',
      title: 'Cold Weather',
      description: 'Bundle up with warm clothes! Good for indoor activities, museums, or cozy cafes. Limit outdoor exposure.'
    });
  }
  
  // Weather condition-based recommendations
  if (condition.includes('thunderstorm')) {
    recommendations.push({
      type: 'dangerous',
      icon: '⛈️',
      title: 'Thunderstorm Alert',
      description: 'Stay indoors! Avoid outdoor activities, swimming, and high places. Perfect time for indoor entertainment.'
    });
  } else if (condition.includes('rain')) {
    recommendations.push({
      type: 'poor',
      icon: '🌧️',
      title: 'Rainy Day',
      description: 'Carry umbrella and waterproof gear. Good for museums, shopping malls, or indoor attractions. Avoid hiking.'
    });
  } else if (condition.includes('snow')) {
    recommendations.push({
      type: 'fair',
      icon: '❄️',
      title: 'Snowy Conditions',
      description: 'Winter activities possible! Skiing, snowboarding, or winter walks. Dress warmly and check road conditions.'
    });
  } else if (condition.includes('mist') || condition.includes('fog')) {
    recommendations.push({
      type: 'poor',
      icon: '🌫️',
      title: 'Low Visibility',
      description: 'Drive carefully and avoid mountain trips. Good for indoor activities. Visibility may improve later.'
    });
  } else if (condition.includes('clear')) {
    recommendations.push({
      type: 'excellent',
      icon: '☀️',
      title: 'Clear Skies',
      description: 'Perfect visibility for sightseeing, photography, and outdoor adventures. Great day for travel!'
    });
  }
  
  // Wind-based recommendations
  if (windSpeed > 15) {
    recommendations.push({
      type: 'poor',
      icon: '💨',
      title: 'Very Windy',
      description: 'Avoid beach activities and outdoor sports. Secure loose items. Good for indoor activities.'
    });
  } else if (windSpeed > 10) {
    recommendations.push({
      type: 'fair',
      icon: '🌬️',
      title: 'Windy Conditions',
      description: 'Moderate wind - good for kite flying! Be cautious with umbrellas and light outdoor gear.'
    });
  }
  
  // Humidity-based recommendations
  if (humidity > 80) {
    recommendations.push({
      type: 'fair',
      icon: '💧',
      title: 'High Humidity',
      description: 'Feels muggy. Stay hydrated, wear breathable fabrics, and take breaks in air-conditioned spaces.'
    });
  }
  
  // Fallback recommendation if no specific conditions triggered
  if (recommendations.length === 0) {
    recommendations.push({
      type: 'good',
      icon: '🌍',
      title: 'General Travel Advice',
      description: `Current conditions: ${temp}°C, ${description}. Check local weather updates and dress appropriately for the temperature.`
    });
  }
  
  console.log('Final recommendations:', recommendations);
  displayTravelRecommendations(recommendations);
}

function displayTravelRecommendations(recommendations) {
  const container = document.getElementById('travel-recommendations');
  
  if (recommendations.length === 0) {
    container.innerHTML = '<div class="loading">No specific recommendations available.</div>';
    return;
  }
  
  const html = recommendations.map(rec => `
    <div class="recommendation-card rec-${rec.type}">
      <div class="rec-header">
        <span class="rec-icon">${rec.icon}</span>
        <span>${rec.title}</span>
      </div>
      <div class="rec-description">${rec.description}</div>
    </div>
  `).join('');
  
  container.innerHTML = html;
}

function applyThemeByTime(sunriseDate, sunsetDate) {
  const now = new Date();
  document.body.classList.remove('light-theme', 'dark-theme');
  if (now >= sunriseDate && now < sunsetDate) {
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.add('dark-theme');
  }
}

// Default: Load Kolkata
fetchWeather("Kolkata");
document.body.classList.add('dark-theme');

