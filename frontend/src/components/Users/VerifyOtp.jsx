import React, { useState } from "react";
import "../../styles/Login.css";
import "../../App.css";
import logo from "../../assets/logo.svg";
import { FaFacebook, FaGoogle } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const VerifyOtp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    console.log(data);
  };

  return (
    <div className="login-container">
      <h1>
        <img src={logo} className="logo" />
      </h1>
      <hr className=" border-2  w-2/3" />
      <p className=" font-light text-sm">OTP has been sent to your Email Id</p>

      <form className=" flex flex-col gap-2" onSubmit={handleSubmit}>
        <input
          type="text"
          className="h-10 border-2 p-2"
          placeholder="Enter OTP"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit" className="h-10 text-white bg-black rounded-md">
          Verify
        </button>
      </form>
      <div className="flex justify-between w-2/3">
        <p className=" font-light text-sm">Not received OTP yet ?</p>
        <p className=" font-light text-sm text-purple-700">Resend OTP</p>
      </div>
    </div>
  );
};

export default VerifyOtp;
