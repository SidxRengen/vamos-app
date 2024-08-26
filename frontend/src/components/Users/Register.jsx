import React, { useState, useEffect } from "react";
import "../../styles/Login.css";
import "../../App.css";
import logo from "../../assets/logo.svg";
import { FaGoogle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import axios from "axios";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    degree: "degree",
    branch: "",
    enrollment: "",
    phone: "",
    year: "year",
    otp: "",
    password: "",
  });

  const [cooldown, setCooldown] = useState(0);
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();
  const [tap, setTap] = useState(true);
  const [otp, setOtp] = useState(true);

  useEffect(() => {
    let interval;
    if (cooldown > 0) {
      setTimer(cooldown);
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    if (cooldown === 0 && interval) {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [cooldown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    try {
      console.log(formData);
      await axios.post(`${import.meta.env.VITE_API_URL}/auth/signup`, formData);
      message.success("Signup successful!");
      navigate("/");
    } catch (err) {
      message.error(err);
    }
  };

  const sendOTP = async () => {
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/verify-email`,
        {
          email: formData.email,
        }
      );
      message.success("OTP Sent Successfully!");
      setCooldown(60); // Set the cooldown period to 60 seconds
    } catch (error) {
      message.error(error.message || "Error sending OTP");
    }
  };

  const branches = [
    "Computer Science Engineering",
    "Mechanical Engineering",
    "Aeronautical Engineering",
    "Chemical Engineering",
    "Petroleum Engineering",
    "Electrical Engineering",
    "Industrial Engineering",
    "Electronics & Communication Engineering",
    "Civil Engineering",
    "Automobile Engineering",
    "Electronics Engineering",
    "Aerospace Engineering",
    "Marine Engineering",
  ];

  return (
    <div className="login-container flex flex-col">
      <h1>
        <img src={logo} className="logo" alt="logo" />
      </h1>
      <hr className="border-2 w-2/3" />
      <div className="flex flex-col gap-4 w-2/3">
        {otp ? (
          <>
            <p className="font-thin mx-auto">Create New Account</p>
            {tap ? (
              <>
                <input
                  type="text"
                  className="h-10 border-2 p-2"
                  placeholder="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  className="h-10 border-2 p-2"
                  placeholder="Enrollment Number"
                  name="enrollment"
                  value={formData.enrollment}
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  className="h-10 border-2 p-2"
                  placeholder="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
                <div className="flex gap-3 w-full">
                  <div className="flex flex-col w-1/2">
                    <select
                      name="year"
                      id="year"
                      required
                      onChange={handleChange}
                      className="h-10 border-2 font-light"
                    >
                      <option value="" disabled selected>
                        Year
                      </option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                    </select>
                  </div>
                  <div className="flex flex-col w-1/2">
                    <select
                      name="degree"
                      id="degree"
                      required
                      onChange={handleChange}
                      className="h-10 border-2 font-light"
                    >
                      <option value="" disabled selected>
                        Degree
                      </option>
                      <option value="UG">UG</option>
                      <option value="PG">PG</option>
                      <option value="PHD">PHD</option>
                    </select>
                  </div>
                </div>
                <select
                  name="branch"
                  id="branch"
                  required
                  onChange={handleChange}
                  className="h-10 border-2 font-light"
                >
                  <option value="" disabled selected>
                    Branch
                  </option>
                  {branches.map((item, index) => (
                    <option key={index} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    setTap(!tap);
                  }}
                  className="h-10 text-white bg-black rounded-md"
                >
                  Continue
                </button>
              </>
            ) : (
              <>
                <input
                  type="email"
                  name="email"
                  className="h-10 border-2 p-2"
                  placeholder="Email ID"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  className="h-10 border-2 p-2"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  onClick={() => {
                    setOtp(false);
                    sendOTP();
                  }}
                  className="h-10 text-white bg-purple-800 rounded-md"
                >
                  Verify Email
                </button>
              </>
            )}
            <hr className="border-2 w-2/3" />
            <p className="font-light text-sm mx-auto">
              Already have an Account?{" "}
              <span
                onClick={() => {
                  navigate("/");
                }}
                className="text-purple-800 cursor-pointer"
              >
                Log in
              </span>
            </p>
            <div className="w-full flex flex-wrap px-4 justify-center gap-2 text-gray-500 text-xs">
              <button onClick={() => navigate("about_us")}>About Us</button>
              <button onClick={() => navigate("contact_us")}>Contact Us</button>
              <button onClick={() => navigate("privacy_policy")}>
                Privacy Policy
              </button>
              <button onClick={() => navigate("terms_and_conditions")}>
                Terms and Conditions
              </button>
              <button
                onClick={() => navigate("cancellation_refund_Policies")}
                className="flex flex-col justify-center items-center"
              >
                <span> Cancellation/Refund Policies</span>
                <span> </span>
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="font-light text-sm">
              OTP has been sent to your Email ID
            </p>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                name="otp"
                className="h-10 border-2 p-2"
                placeholder="Enter OTP"
                value={formData.otp}
                onChange={handleChange}
                required
              />
              <button
                onClick={handleSubmit}
                className="h-10 text-white bg-black rounded-md"
              >
                Verify and Create Account
              </button>
            </div>
            <div className="flex justify-between">
              <p className="font-light text-sm">Not received OTP yet?</p>
              <p
                className={`font-light text-sm ${
                  cooldown > 0
                    ? "text-gray-500"
                    : "text-purple-700 cursor-pointer"
                }`}
                onClick={() => {
                  if (cooldown === 0) {
                    sendOTP();
                  }
                }}
              >
                {cooldown > 0 ? `Resend OTP in ${timer}s` : "Resend OTP"}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Register;
