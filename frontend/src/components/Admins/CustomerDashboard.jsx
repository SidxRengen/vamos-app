import { useState, useEffect } from "react";
import axios from "axios";
import { Select, DatePicker, Button } from "antd";
import DataTable from "./DataTable";
import MapData from "../MapData";

const { Option } = Select;

const CustomerDashboard = () => {
  const getLocationNameById = (locationValue) => {
    const locId = Number(locationValue);
    if (!Number.isFinite(locId)) {
      return locationValue || "Unknown Location";
    }

    const location = MapData.find((loc) => loc.loc === locId);
    return location ? location.name : locationValue || "Unknown Location";
  };

  const [customerId, setCustomerId] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [customerData, setCustomerData] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // Fetch all users when the component mounts
    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/dashboard/allUsers`
        );
        setUsers(response.data);
      } catch (error) {
        console.error("Error fetching users", error);
      }
    };

    fetchUsers();
  }, []);

  const fetchCustomerData = async () => {
    try {
      if (!customerId || !startDate) return; // Ensure both customerId and startDate are provided

      const response = await axios.get(
        `${
          import.meta.env.VITE_API_URL
        }/dashboard/customers/weekwise/${customerId}`,
        {
          params: { startDate: startDate.format("YYYY-MM-DD") }, // Format date for query
        }
      );

      // Map the 'from' and 'to' fields to their corresponding location names
      const mappedRides = response.data.rides.map((ride) => ({
        ...ride,
        from: ride.pickupLocation?.address || getLocationNameById(ride.from),
        to: ride.dropoffLocation?.address || getLocationNameById(ride.to),
      }));

      setCustomerData({ ...response.data, rides: mappedRides });
    } catch (error) {
      console.error("Error fetching customer data", error);
    }
  };

  const columns = [
    { Header: "Driver Details", accessor: "driver_details.name" },
    { Header: "From", accessor: "from" },
    { Header: "To", accessor: "to" },
    { Header: "Charge(₹)", accessor: "charge" },
    { Header: "Arrival(min)", accessor: "arrival" },
  ];

  return (
    <div>
      <h2>Customer Dashboard</h2>
      <div className="mb-4">
        <Select
          placeholder="Select Customer"
          onChange={(value) => setCustomerId(value)}
          style={{ width: 200, marginRight: 16 }}
        >
          {users.map((user) => (
            <Option key={user._id} value={user._id}>
              {user.username}
            </Option>
          ))}
        </Select>
        <DatePicker
          onChange={(date) => setStartDate(date)}
          format="YYYY-MM-DD"
          style={{ marginRight: 16 }}
        />
        <Button type="primary" onClick={fetchCustomerData}>
          Fetch Data
        </Button>
      </div>
      {customerData && (
        <div>
          <h3 className="text-lg font-semibold">
            Customer: {customerData.user.username}
          </h3>
          <p>Email: {customerData.user.email}</p>
          <p>Phone: {customerData.user.phone}</p>
          <p>Number of Rides: {customerData.numberOfRides}</p>
          <DataTable columns={columns} data={customerData.rides} />
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
