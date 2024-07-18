import { message } from "antd";
import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  const handleLogOut = () => {
    localStorage.removeItem("token");
    message.success("Log Out Sucessfully!");
    navigate("/");
  };
  return (
    <div className="flex flex-col items-center">
      <button onClick={handleLogOut} className="bg-black text-white p-2">
        LogOut
      </button>
      Home
    </div>
  );
}

export default Home;
