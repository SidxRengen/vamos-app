// src/components/DriverDashboard.js
import React, { useState } from "react";
import axios from "axios";
import { DatePicker, Button, Row, Col } from "antd";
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
  const [selectedDate, setSelectedDate] = useState(null); // Selected date from DatePicker
  const [drivers, setDrivers] = useState([]);
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [],
  });

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  const fetchDriverData = () => {
    if (!selectedDate) {
      alert("Please select a date first.");
      return;
    }

    const formattedDate = selectedDate.format("YYYY-MM-DD"); // Format date for API

    axios
      .post(`${import.meta.env.VITE_API_URL}/dashboard/drivers/daywise`, {
        date: formattedDate,
      })
      .then((response) => {
        setDrivers(response.data);
        generateChartData(response.data);
      })
      .catch((error) => {
        console.error("Error fetching driver data:", error);
      });
  };

  const generateChartData = (drivers) => {
    const labels = drivers.map((driver) => driver.driver.name);
    const rideCounts = drivers.map((driver) => driver.numberOfRides);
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
    { Header: "Name", accessor: "driver.name" },
    { Header: "Phone Number", accessor: "driver.phoneNumber" },
    { Header: "Number of Trips", accessor: "numberOfRides" },
    { Header: "UPI ID", accessor: "onlineDuration" },
  ];

  return (
    <div>
      <h2>Driver Dashboard</h2>
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <DatePicker
            onChange={handleDateChange}
            format="YYYY-MM-DD"
            style={{ marginRight: 16 }}
          />
          <Button
            type="primary"
            onClick={fetchDriverData}
            style={{ marginBottom: "20px" }}
          >
            Fetch Data
          </Button>
        </Col>

        <div style={{ margin: "20px 0" }}>
          <Bar data={chartData} options={{ responsive: true }} />
        </div>
      </Row>
      <DataTable columns={columns} data={drivers} />
    </div>
  );
};

export default DriverDashboard;
