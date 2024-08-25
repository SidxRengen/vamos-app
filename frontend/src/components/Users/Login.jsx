import React, { useState } from "react";
import "../../styles/Login.css";
import logo from "../../assets/logo.svg";
import { FaFacebook, FaGoogle } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.post("http://localhost:5001/auth/login", {
        email,
        password,
      });
      message.success("Login Sucessfully!");
      const { data } = response;
      localStorage.setItem("token", data.token);
      localStorage.setItem("id", data.user._id);
      navigate("/home");
      // Redirect to another page or update the state to show the logged-in view
    } catch (err) {
      console.log(err);
      message.warning("Invalid email or password");
      setError("Invalid email or password");
    }
  };

  return (
    <div className="login-container">
      <h1>
        <img src={logo} className="logo" />
      </h1>
      <hr className=" border-2  w-2/3" />
      <p className="font-thin">login or sign up</p>

      <form className=" flex flex-col gap-2" onSubmit={handleSubmit}>
        <input
          type="email"
          className="h-10 border-2 p-2"
          placeholder="Email ID"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
      {/* <p className=" font-thin">or continue with</p>
      <div className="social-login">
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
        <a href="#" className="text-blue-600" onClick={() => navigate("/register")}>
          Sign up
        </a>
      </p>
    </div>
  );
};

export default Login;
