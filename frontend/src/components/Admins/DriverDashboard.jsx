// src/components/DriverDashboard.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import DataTable from "./DataTable";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DriverDashboard = () => {
  const [drivers, setDrivers] = useState([]);
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });

  useEffect(() => {
    axios
      .get("http://localhost:5001/drivers/allDrivers")
      .then((response) => {
        setDrivers(response.data);
        generateChartData(response.data);
      })
      .catch((error) => {
        console.error("Error fetching driver data:", error);
      });
  }, []);

  const generateChartData = (drivers) => {
    const labels = drivers.map((driver) => driver.name);
    const rideCounts = drivers.map((driver) => driver.numberOfTrips);
    const onlineDurations = drivers.map((driver) => driver.onlineDuration);

    setChartData({
      labels,
      datasets: [
        {
          label: "Number of Rides",
          data: rideCounts,
          backgroundColor: "rgba(75, 192, 192, 0.5)",
        },
        {
          label: "Online Duration (hrs)",
          data: onlineDurations,
          backgroundColor: "rgba(153, 102, 255, 0.5)",
        },
      ],
    });
  };

  const columns = [
    { Header: "Name", accessor: "name" },
    { Header: "Phone Number", accessor: "phoneNumber" },
    { Header: "Number of Trips", accessor: "numberOfTrips" },
    { Header: "Online Duration (hrs)", accessor: "onlineDuration" },
  ];

  return (
    <div>
      <h2>Driver Dashboard</h2>
      <div style={{ margin: "20px 0" }}>
        <Bar data={chartData} options={{ responsive: true }} />
      </div>
      <DataTable columns={columns} data={drivers} />
    </div>
  );
};

export default DriverDashboard;
