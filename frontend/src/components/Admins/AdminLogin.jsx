import React, { useState } from "react";
import "../../styles/Login.css";
import logo from "../../assets/logo.svg";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import axios from "axios";

const AdminLogin = () => {
  const [formData, setFormData] = useState({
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
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/admin/login`,
        formData
      );

      const token = res.data.token;
      const adminId = res.data.payload.id;

      localStorage.setItem("adminId", adminId);
      localStorage.setItem("token", token);

      message.success("Login successful!");
      navigate("/admin/dashboard");
    } catch (err) {
      message.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">
      <img src={logo} alt="Logo" className="logo" />
      <h2>Admin Login</h2>
      <form className=" flex flex-col gap-2" onSubmit={handleSubmit}>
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
          Login
        </button>
      </form>
      {/* <p>
        Don't have an account?{" "}
        <a href="#" onClick={() => navigate("/admin/signup")}>
          Sign up
        </a>
      </p> */}
    </div>
  );
};

export default AdminLogin;
