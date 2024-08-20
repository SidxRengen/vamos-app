import React, { useEffect } from "react";
import { FaUserFriends } from "react-icons/fa";
import { AiOutlineLeft } from "react-icons/ai";
import { Link } from "react-router-dom";
import axios from "axios";

const DriverHistoryPage = () => {
  useEffect(() => {
    gethistory();
  });
  // const getUserHistory = async (userId) => {
  //   try {
  //     const response = await axios.get('http://localhost:5001/fro-to', {
  //       data: { userId },
  //       headers: {
  //         'Content-Type': 'application/json',
  //         'Authorization': `Bearer your_token_here` // If you need to send an authorization token
  //       }
  //     });
  //     console.log('User History:', response.data);
  //     return response.data;
  //   } catch (error) {
  //     console.error('Error fetching user history:', error);
  //     throw error;
  //   }
  // };

  const gethistory = async () => {
   

    const data = {
      userId: localStorage.getItem("id"),
    };
    console.log(data);
    try {
      const response = await axios.get("http://localhost:5001/from-to", data);
      console.log(response);
    } catch (error) {
      console.error("Error:", error);
      message.error("An error occurred while booking the ride");
    }
  };
  
  const historyData = [
    {
      id: 1,
      name: "Driver",
      from: "RKB-046",
      to: "LHC-001",
      time: "11:38am",
      date: "Today",
      passengers: 2,
    },
    {
      id: 2,
      name: "Erick - 02",
      from: "RKB-046",
      to: "LHC-001",
      time: "11:38am",
      date: "Today",
      passengers: 2,
    },
    {
      id: 3,
      name: "Erick - 10",
      from: "RKB-046",
      to: "LHC-001",
      time: "11:25am",
      date: "Yesterday",
      passengers: 2,
    },
    {
      id: 4,
      name: "Erick - 05",
      from: "RKB-046",
      to: "LHC-001",
      time: "11:38am",
      date: "Yesterday",
      passengers: 2,
    },
  ];

  return (
    <div className="bg-gray-100 h-screen p-4">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Link
          to="/driver/home"
          className="flex justify-center items-center p-3 shadow-lg rounded-[5px] m-2"
        >
          {" "}
          <AiOutlineLeft className="text-xl" />
        </Link>
        <h1 className="ml-2 text-xl font-semibold">History</h1>
      </div>

      {/* History Section */}
      {["Today", "Yesterday"].map((day) => (
        <div key={day}>
          <h2 className="text-gray-500 font-semibold mb-2">{day}</h2>
          {historyData
            .filter((item) => item.date === day)
            .map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-md p-4 mb-4 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-lg font-semibold">{item.name}</h3>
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
                    <span className="text-sm text-gray-500">
                      {item.passengers}
                    </span>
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
