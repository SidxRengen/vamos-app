import { useState } from "react";
import "../../styles/Login.css";
import "../../App.css";
import logo from "../../assets/logo.svg";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import axios from "axios";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    ERickNumber: "",
    vehicleRegistrationNumber: "",
    rating: 5,
    numberOfTrips: 0,
    phoneNumber: "",
    UPI_Id: "",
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
    const driverNumber = Number(formData.ERickNumber);

    if (!Number.isInteger(driverNumber) || driverNumber <= 0) {
      message.warning("Please enter a valid e-rickshaw number");
      return;
    }

    if (!formData.UPI_Id.trim()) {
      message.warning("Please enter UPI ID");
      return;
    }

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/drivers/signup`,
        {
          ...formData,
          ERickNumber: driverNumber,
        }
      );
      message.success("Signup successful!");
      navigate("/driver");
    } catch (err) {
      message.error(err.response.data.message || "Signup failed");
    }
  };

  return (
    <div className="login-container flex flex-col">
      <h1>
        <img src={logo} className="logo" alt="Logo" />
      </h1>
      <hr className="border-2 w-2/3" />
      <div className="flex flex-col gap-4 w-2/3">
        <p className="font-thin mx-auto">Create New Account</p>
        <input
          type="text"
          className="h-10 border-2 p-2"
          placeholder="Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          className="h-10 border-2 p-2"
          placeholder="ERick Number"
          name="ERickNumber"
          value={formData.ERickNumber}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          className="h-10 border-2 p-2"
          placeholder="Vehicle Registration Number"
          name="vehicleRegistrationNumber"
          value={formData.vehicleRegistrationNumber}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          className="h-10 border-2 p-2 "
          placeholder="UPI ID"
          name="UPI_Id"
          value={formData.UPI_Id}
          onChange={handleChange}
          required
        />
        {/* <input
          type="text"
          className="h-10 border-2 p-2 "
          placeholder="Number of Trips"
          name="numberOfTrips"
          value={formData.numberOfTrips}
          onChange={handleChange}
          required
        /> */}
        {/* <div className="flex"> */}
        {/* <input
            type="text"
            className="h-10 w-1/2 border-2 p-2"
            placeholder="Rating"
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            required
          /> */}
        <input
          type="text"
          className="h-10 border-2 p-2 "
          placeholder="Phone Number"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
          required
        />
        {/* </div> */}
        <input
          type="password"
          className="h-10 border-2 p-2"
          placeholder="Password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <button
          onClick={handleSubmit}
          className="h-10 text-white bg-black rounded-md"
        >
          Create Account
        </button>
        <p className="font-light text-sm mx-auto">
          Already have an Account?{" "}
          <span onClick={() => navigate("/driver")} className="text-purple-800">
            log in
          </span>
        </p>
      </div>
    </div>
  );
};

export default Register;
