<!-- src/components/WeatherChart.vue -->
<template>
  <div class="chart-wrapper">
    <h3>{{ title }}</h3>
    <Line v-if="chartData" :data="chartData" :options="chartOptions" />
    <p v-else>No historical data available.</p>
  </div>
</template>

<script setup>
import { defineProps, computed } from 'vue';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const props = defineProps({
  historicalData: Array,
  dataKey: String,
  title: String,
  color: String,
  unit: String,
});

const chartData = computed(() => {
  if (!props.historicalData || props.historicalData.length === 0) {
    return null;
  }
  return {
    labels: props.historicalData.map(d => new Date(d.date).toLocaleTimeString([], { hour: 'numeric', minute: 'numeric' })),
    datasets: [
      {
        label: props.title,
        backgroundColor: props.color,
        borderColor: props.color,
        data: props.historicalData.map(d => d[props.dataKey]),
        tension: 0.1,
        pointRadius: 0,
      },
    ],
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      ticks: {
        callback: (value) => `${value} ${props.unit}`,
      },
    },
  },
};
</script>

<style scoped>
.chart-wrapper {
  position: relative;
  height: 300px;
}
h3 {
  text-align: center;
  color: #3f51b5;
  margin-bottom: 1rem;
}
</style>