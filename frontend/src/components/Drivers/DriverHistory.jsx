import { useEffect, useState } from "react";
import { FaUserFriends } from "react-icons/fa";
import { AiOutlineLeft } from "react-icons/ai";
import { Link } from "react-router-dom";
import axios from "axios";
import MapData from "../MapData";

const DriverHistoryPage = () => {
  const [historyData, setHistoryData] = useState({});

  useEffect(() => {
    getHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getHistory = async () => {
    const data = {
      Id: localStorage.getItem("id"),
    };
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/from-to/driverHistory`,
        data
      );
      const formattedData = formatData(response.data);
      setHistoryData(formattedData);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const getLocationNameById = (locationValue) => {
    const locId = Number(locationValue);
    if (!Number.isFinite(locId)) {
      return locationValue || "Unknown Location";
    }

    const location = MapData.find((loc) => loc.loc === locId);
    return location ? location.name : locationValue || "Unknown Location";
  };

  const formatData = (data) => {
    return data.reduce((acc, item) => {
      const date = new Date(item.date).toLocaleDateString(); // Format date to local date string
      if (!acc[date]) {
        acc[date] = [];
      }

      acc[date].push({
        id: item._id,
        name: item.userId?.username, // Assuming you will populate this name later
        from: item.pickupLocation?.address || getLocationNameById(item.from),
        to: item.dropoffLocation?.address || getLocationNameById(item.to),
        time: new Date(item.date).toLocaleTimeString(), // Format time
        peeps: item.peeps,
      });
      return acc;
    }, {});
  };
  const sortedDates = Object.keys(historyData).sort((a, b) => {
    const dateA = new Date(a);
    const dateB = new Date(b);
    return dateB - dateA; // Sort dates in descending order
  });
  sortedDates.reverse();
  return (
    <div className="bg-gray-100 h-screen p-4">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Link
          to="/driver/home"
          className="flex justify-center items-center p-3 shadow-lg rounded-[5px] m-2"
        >
          <AiOutlineLeft className="text-xl" />
        </Link>
        <h1 className="ml-2 text-xl font-semibold">History</h1>
      </div>

      {/* History Section */}
      {sortedDates.map((date) => (
        <div key={date}>
          <h2 className="text-gray-500 font-semibold mb-2">{date}</h2>
          {historyData[date]
            .sort((a, b) => {
              const timeA = new Date(`${date} ${a.time}`);
              const timeB = new Date(`${date} ${b.time}`);
              return timeB - timeA; // Sort times in descending order
            })
            .reverse()
            .map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-md p-4 mb-4 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-lg font-semibold">{item?.name}</h3>
                  <p className="text-sm text-gray-500">
                    From <span className="text-black">{item.from}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    To <span className="text-black">{item.to}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{item.time}</p>
                  <div className="flex items-center justify-end">
                    <FaUserFriends className="text-gray-500 mr-1" />
                    <span className="text-sm text-gray-500">{item.peeps}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
};

export default DriverHistoryPage;
