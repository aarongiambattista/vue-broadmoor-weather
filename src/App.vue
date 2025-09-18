<!-- src/App.vue -->
<template>
  <div id="app">
    <header class="dashboard-header">
      <h1>Vue Weather Station</h1>
      <p v-if="latestData">Last updated: {{ new Date(latestData.date).toLocaleString() }}</p>
    </header>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div v-if="latestData" class="tiles-grid">
      <div class="tile">
        <h2>Temperature</h2>
        <p>{{ latestData.tempf }}°F</p>
        <small>Feels Like: {{ latestData.feelsLike }}°F</small>
      </div>
       <div class="tile">
        <h2>Humidity</h2>
        <p>{{ latestData.humidity }}%</p>
      </div>
      <div class="tile">
        <h2>Wind</h2>
        <p>{{ latestData.windspeedmph }} mph</p>
        <small>Direction: {{ latestData.winddir }}°</small>
      </div>
      <div class="tile">
        <h2>Rainfall</h2>
        <p>{{ latestData.dailyrainin }}"</p>
        <small>Total: {{ latestData.yearlyrainin }}"</small>
      </div>
      <div class="tile">
        <h2>Pressure</h2>
        <p>{{ latestData.baromrelin }} inHg</p>
      </div>
      <div class="tile">
        <h2>UV Index</h2>
        <p>{{ latestData.uv }}</p>
      </div>
    </div>
    <div v-else-if="!error" class="loading">Loading Weather Data...</div>
    
    <div class="graph-container">
      <div class="charts-grid">
        <WeatherChart :historical-data="historicalData" data-key="tempf" title="Temperature Trend" color="#ff7300" unit="°F" />
        <WeatherChart :historical-data="historicalData" data-key="humidity" title="Humidity Trend" color="#387908" unit="%" />
        <WeatherChart :historical-data="historicalData" data-key="windspeedmph" title="Wind Speed Trend" color="#0088FE" unit="mph" />
        <WeatherChart :historical-data="historicalData" data-key="hourlyrainin" title="Hourly Rainfall" color="#00C49F" unit="in" />
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import WeatherChart from './components/WeatherChart.vue';

const latestData = ref(null);
const historicalData = ref([]);
const error = ref(null);

const fetchData = async () => {
  const macAddress = import.meta.env.VITE_MAC_ADDRESS;
  const apiKey = import.meta.env.VITE_API_KEY;
  const applicationKey = import.meta.env.VITE_APPLICATION_KEY;
  const url = `https://rt.ambientweather.net/v1/devices?macAddress=${macAddress}&apiKey=${apiKey}&applicationKey=${applicationKey}&limit=288`;

  try {
    const response = await axios.get(url);
    if (response.data && response.data.length > 0) {
      const apiData = response.data;
      const firstItem = apiData[0];
      
      latestData.value = firstItem.lastData ? firstItem.lastData : firstItem;
      historicalData.value = firstItem.lastData ? [] : apiData.slice().reverse();
      error.value = null;
    } else {
      throw new Error("Received empty or invalid data from API.");
    }
  } catch (err) {
    error.value = 'Failed to fetch weather data. Please check API keys and network connection.';
    console.error(err);
  }
};

onMounted(() => {
  fetchData();
  setInterval(fetchData, 15 * 60 * 1000); // Poll every 15 minutes
});
</script>

<style>
/* Global Styles */
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background-color: #f0f2f5;
  color: #333;
  margin: 0;
  padding: 20px;
}

#app {
  max-width: 1200px;
  margin: auto;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 30px;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  color: #1a237e;
  font-weight: bold;
}

.tiles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.tile {
  background-color: #ffffff;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: transform 0.2s;
}

.tile:hover {
  transform: translateY(-5px);
}

.tile h2 {
  margin-top: 0;
  font-size: 1.1rem;
  color: #3f51b5;
}

.tile p {
  font-size: 2.2rem;
  font-weight: bold;
  margin: 10px 0;
  color: #1a237e;
}

.tile small {
  font-size: 0.9rem;
  color: #777;
}

.graph-container {
  background-color: #ffffff;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
}

.loading, .error-banner {
  text-align: center;
  font-size: 1.5rem;
  padding: 50px;
  color: #555;
}

.error-banner {
  background-color: #ffebee;
  color: #c62828;
  border-radius: 8px;
  margin-bottom: 20px;
}
</style>