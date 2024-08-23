// src/components/CustomerWeekwiseData.js
import React, { useEffect, useState } from "react";
import { getCustomerWeekwiseData } from "../services/api";
import DataTable from "./DataTable";

const CustomerWeekwiseData = ({ customerId, startDate }) => {
  const [customerData, setCustomerData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getCustomerWeekwiseData(customerId, startDate);
        setCustomerData(response.data);
      } catch (error) {
        console.error("Error fetching customer data:", error);
      }
    };

    fetchData();
  }, [customerId, startDate]);

  const columns = [
    { Header: "Ride ID", accessor: "_id" },
    { Header: "Driver", accessor: "driver_details.name" },
    { Header: "Pickup Location", accessor: "pickupLocation" },
    { Header: "Drop Location", accessor: "dropLocation" },
    { Header: "Duration", accessor: "duration" },
    // Add other fields as needed
  ];

  return (
    <div>
      {customerData && (
        <>
          <h2 className="text-xl font-semibold mb-4">
            Customer: {customerData.user.username} ({customerData.user.email})
          </h2>
          <p>Number of Rides: {customerData.numberOfRides}</p>
          <DataTable columns={columns} data={customerData.rides} />
        </>
      )}
    </div>
  );
};

export default CustomerWeekwiseData;