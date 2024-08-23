// src/components/DriverDaywiseData.js
import React, { useEffect, useState } from "react";
import { getDriverDaywiseData } from "../services/api";
import DataTable from "./DataTable";
import DriverDurationGraph from "./DriverDurationGraph";

const DriverDaywiseData = ({ driverId, date }) => {
  const [driverData, setDriverData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getDriverDaywiseData(driverId, date);
        setDriverData(response.data);
      } catch (error) {
        console.error("Error fetching driver data:", error);
      }
    };

    fetchData();
  }, [driverId, date]);

  const columns = [
    { Header: "Ride ID", accessor: "_id" },
    { Header: "Pickup Location", accessor: "pickupLocation" },
    { Header: "Drop Location", accessor: "dropLocation" },
    { Header: "Duration", accessor: "duration" },
    // Add other fields as needed
  ];

  return (
    <div>
      {driverData && (
        <>
          <h2 className="text-xl font-semibold mb-4">
            Driver: {driverData.driver.name} ({driverData.driver.phoneNumber})
          </h2>
          <p>Number of Rides: {driverData.numberOfRides}</p>
          <p>Online Duration: {driverData.onlineDuration} minutes</p>
          <DataTable columns={columns} data={driverData.rides} />
        </>
      )}
    </div>
  );
};

export default DriverDaywiseData;