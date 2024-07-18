import React, { useState } from "react";
import "../styles/Login.css";
import "../App.css";
import logo from "../assets/logo.svg";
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    // e.preventDefault();
    try {
      console.log(formData);
      await axios.post("http://localhost:5001/auth/signup", formData);
      message.success("Signup successful!");
      navigate("/");
      // Optionally, redirect the user or update the state
    } catch (err) {
      message.error(err);
    }
  };
  const sendOTP = async () => {
    try {
      const res = await axios.post("http://localhost:5001/auth/verify-email", {
        email: formData.email,
      });
      message.success("OTP Send Sucessfully!");
    } catch (error) {
      message.error(err);
    }
  };
  const navigate = useNavigate();
  const [tap, setTap] = useState(true);
  const [otp, setOtp] = useState(true);
  const branches = [
    "Computer Science Engineering",
    "	Mechanical Engineering",
    "Aeronautical Engineering",
    "Chemical Engineering",
    "Chemical Engineering",
    "Petroleum Engineering",
    "Electrical Engineering",
    "Industrial Engineering",
    "Electronics & Communication Engineering",
    "Civil Engineering",
    " Automobile Engineering",
    "Electronics Engineering",
    " Aerospace Engineering",
    "	Marine Engineering",
  ];
  return (
    <div className="login-container flex flex-col">
      <h1>
        <img src={logo} className="logo" />
      </h1>
      <hr className=" border-2  w-2/3" />
      <div className=" flex flex-col gap-4 w-2/3 ">
        {otp ? (
          <>
            {" "}
            <p className=" font-thin mx-auto">Create New Account</p>
            {tap ? (
              <>
                <input
                  type="text"
                  className="h-10 border-2 p-2"
                  placeholder="Username"
                  name="username"
                  value={formData.username}
                  onChange={(e) => handleChange(e)}
                  required
                />
                <input
                  type="text"
                  className="h-10 border-2 p-2"
                  placeholder="Enrollment Number"
                  name="enrollment"
                  value={formData.enrollment}
                  onChange={(e) => handleChange(e)}
                  required
                />
                <input
                  type="text"
                  className="h-10 border-2 p-2"
                  placeholder="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange(e)}
                  required
                />
                <div className="flex gap-3 w-full">
                  <div className="flex flex-col w-1/2">
                    {/* <span className="text-purple-600 font-bold">year</span> */}
                    <select
                      name="year"
                      id="year"
                      required
                      // value={formData.year}
                      onChange={(e) => handleChange(e)}
                      className=" h-10 border-2 font-light"
                    >
                      <option value="" disabled selected>
                        Year
                      </option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                  </div>
                  <div className="flex flex-col w-1/2">
                    {/* <span className="text-purple-600 font-bold">degree</span> */}
                    <select
                      name="degree"
                      id="degree"
                      // value={formData.degree}
                      required
                      onChange={(e) => handleChange(e)}
                      className=" h-10 border-2 font-light"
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
                  id="degree"
                  // value={formData.degree}
                  required
                  onChange={(e) => handleChange(e)}
                  className=" h-10 border-2 font-light"
                >
                  <option value="" disabled selected>
                    Branch
                  </option>
                  {branches?.map((item, index) => {
                    return (
                      <option id={index} value={item}>
                        {item}
                      </option>
                    );
                  })}
                </select>
                <button
                  onClick={() => {
                    setTap(!tap);
                  }}
                  // type="submit"
                  className="h-10 text-white bg-black rounded-md"
                >
                  continue
                </button>
              </>
            ) : (
              <>
                {" "}
                <input
                  type="email"
                  name="email"
                  className="h-10 border-2 p-2"
                  placeholder="Email ID"
                  value={formData.email}
                  onChange={(e) => handleChange(e)}
                  required
                />
                <input
                  type="password"
                  name="password"
                  className="h-10 border-2 p-2"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => handleChange(e)}
                  required
                />
                <button
                  onClick={() => {
                    setOtp(false);
                    sendOTP();
                  }}
                  // type="submit"
                  className="h-10 text-white bg-purple-800 rounded-md"
                >
                  Verify Email
                </button>
              </>
            )}
            <hr className=" border-2  w-2/3" />
            {/* <button
              type="submit"
              className="h-10 flex justify-center items-center text-white bg-black rounded-md w-2/3"
            >
              <span>continue with </span>{" "}
              <FaGoogle className="ml-2" color="red" size={20} />
            </button> */}
            <p className=" font-light text-sm mx-auto">
              Already have an Account?{" "}
              <span
                onClick={() => {
                  navigate("/");
                }}
                className="text-purple-800"
              >
                log in
              </span>
            </p>
          </>
        ) : (
          <>
            <p className=" font-light text-sm">
              OTP has been sent to your Email Id
            </p>
            <div className=" flex flex-col gap-2">
              <input
                type="text"
                name="otp"
                className="h-10 border-2 p-2"
                placeholder="Enter OTP"
                value={formData.otp}
                onChange={(e) => handleChange(e)}
                required
              />
              <button
                // type="submit"
                onClick={handleSubmit}
                className="h-10 text-white bg-black rounded-md"
              >
                Verify and Create Account
              </button>
            </div>
            <div className="flex justify-between">
              <p className=" font-light text-sm">Not received OTP yet ?</p>
              <p
                className=" font-light text-sm text-purple-700"
                onClick={() => {
                  sendOTP();
                }}
              >
                Resend OTP
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Register;
