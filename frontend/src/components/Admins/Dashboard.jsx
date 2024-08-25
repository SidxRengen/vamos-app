import React, { useState } from "react";
import DriverDashboard from "./DriverDashboard";
import CustomerDashboard from "./CustomerDashboard";
import { message } from "antd";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [Side, setSide] = useState(true);
  const navigate = useNavigate();
  const handleLogOut = () => {
    localStorage.removeItem("token");
    message.success("Log Out Successfully!");
    navigate("/admin");
  };
  return (
    <div className="w-lvw h-full">
      <div className="w-lvw flex justify-center">
        <span
          onClick={handleLogOut}
          className="bg-black p-2 text-white rounded-lg"
        >
          Log Out
        </span>
      </div>
      <h1 className="text-center text-3xl font-bold">Dashboard Home</h1>
      <nav className="w-full ">
        <ul className="flex w-full justify-between border-2 ">
          <li
            className={
              !Side
                ? "w-1/2 text-center py-2"
                : "w-1/2 bg-black text-white text-center py-2"
            }
            onClick={() => setSide(true)}
          >
            Driver Side
          </li>
          <li
            className={
              Side
                ? "w-1/2 text-center py-2"
                : "w-1/2 bg-black text-white text-center py-2"
            }
            onClick={() => setSide(false)}
          >
            Customer Side
          </li>
        </ul>
      </nav>
      {Side ? (
        <>
          <DriverDashboard />
        </>
      ) : (
        <>
          <CustomerDashboard />
        </>
      )}
    </div>
  );
}

export default Dashboard;
