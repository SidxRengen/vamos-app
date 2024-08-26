import React, { useState } from "react";
import "../../styles/Login.css";
import logo from "../../assets/logo.svg";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import axios from "axios";

const AdminSignup = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/admin/signup`,
        formData
      );
      message.success("Admin Signup successful!");
      navigate("/admin");
    } catch (err) {
      message.error(err.response.data.message);
    }
  };

  return (
    <div className="login-container">
      <img src={logo} alt="Logo" className="logo" />
      <h2>Admin Signup</h2>
      <form className=" flex flex-col gap-2" onSubmit={handleSubmit}>
        <input
          type="text"
          className="h-10 border-2 p-2"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          className="h-10 border-2 p-2"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          className="h-10 border-2 p-2"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <button className="h-10 text-white bg-black rounded-md" type="submit">
          Signup as Admin
        </button>
      </form>
      <p>
        have an account?
        <a href="#" onClick={() => navigate("/admin")}>
          {" "}
          Login
        </a>
      </p>
    </div>
  );
};

export default AdminSignup;
