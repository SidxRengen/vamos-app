// src/components/DriverDurationGraph.js
import React from "react";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, LineElement, CategoryScale, LinearScale, PointElement } from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

const DriverDurationGraph = ({ data, labels }) => {
  const chartData = {
    labels: labels, // e.g., ["Monday", "Tuesday", "Wednesday", ...]
    datasets: [
      {
        label: "Online Duration (in minutes)",
        data: data, // e.g., [30, 45, 60, ...]
        fill: false,
        borderColor: "rgba(75,192,192,1)",
        tension: 0.4,
      },
    ],
  };

  return <Line data={chartData} />;
};

export default DriverDurationGraph;