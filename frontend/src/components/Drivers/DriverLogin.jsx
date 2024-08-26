import React, { useState } from "react";
import "../../styles/Login.css";
import logo from "../../assets/logo.svg";
import { FaFacebook, FaGoogle } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import axios from "axios";

function DriverLogin() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function parseJwt(token) {
    var base64Url = token.split(".")[1];
    var base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    var jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );

    return JSON.parse(jsonPayload);
  }
  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/drivers/login`,
        {
          phoneNumber,
          password,
        }
      );
      message.success("Login Successful!");
      const { data } = response;
      localStorage.setItem("token", data.token);
      localStorage.setItem("id", parseJwt(data?.token)?.driverId); // Store ERickNumber
      navigate("/driver/home");
    } catch (err) {
      console.log(err);
      setError("Invalid phone Number or password");
      message.error("Invalid phone Number or password");
    }
  };

  return (
    <div className="login-container">
      <h1>
        <img src={logo} className="logo" alt="Logo" />
      </h1>
      <hr className="border-2 w-2/3" />
      <p className="font-thin">Login or sign up</p>
      <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
        <input
          type="text"
          className="h-10 border-2 p-2"
          placeholder="Phone Number"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          required
        />
        <input
          type="password"
          className="h-10 border-2 p-2"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="h-10 text-white bg-black rounded-md">
          Continue
        </button>
      </form>
      {error && <p className="error-message">{error}</p>}{" "}
      {/* Display error message */}
      <p className="font-thin">or continue with</p>
      {/* <div className="social-login">
        <button>
          <FaFacebook size={30} color="blue" />
        </button>
        <button>
          <FaGoogle color="red" size={30} />
        </button>
        <button>
          <MdEmail color="black" size={30} />
        </button>
      </div> */}
      <p>
        Don't have an account?{" "}
        <a href="#" onClick={() => navigate("/driver/signup")}>
          Sign up
        </a>
      </p>
    </div>
  );
}

export default DriverLogin;
