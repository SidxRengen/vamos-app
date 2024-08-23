import React, { useState } from "react";
import "../../styles/Login.css";
import "../../App.css";
import logo from "../../assets/logo.svg";
import { FaFacebook, FaGoogle } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const Payment = () => {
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
      <p className=" font-light text-sm">Choose a preferred payment method</p>

      <form className=" flex flex-col gap-2" onSubmit={handleSubmit}>
        <div className="p-4 border-2 rounded-2xl bg-purple-800 text-white">
          <h3 className="font-bold">AutoPay Weekly</h3>
          <p className="text-sm font-light">
            Your weekly ride charges will be automatically deducted from your
            linked bank account.
          </p>
        </div>
        <div className="p-4 border-2 rounded-2xl border-purple-800">
          <h3 className="font-bold text-purple-800">AutoPay Weekly</h3>
          <p className="text-sm font-light text-purple-800">
            Your weekly ride charges will be automatically deducted from your
            linked bank account.
          </p>
        </div>
      </form>

      <p className=" font-thin text-sm">
        You can change your payment method after login.
      </p>
    </div>
  );
};

export default Payment;
