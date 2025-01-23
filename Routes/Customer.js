require("dotenv").config();
const express = require("express");
const Customer = require("../schema/CustomerSchema");
const CustomerRoute = express.Router();

CustomerRoute.post("/Customer", async (req, res) => {
  try {
    const { Name, PhoneNumber, ShopName, Address, ride, lat, long } = req.body;

    if (
      !Name ||
      !PhoneNumber ||
      !ShopName ||
      !Address ||
      !ride ||
      !lat ||
      !long
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newCustomer = new Customer({
      Name,
      PhoneNumber,
      ShopName,
      Address,
      ride,
      lat,
      long,
    });
    await newCustomer.save();
    res.status(201).json({
      message: "Customer created successfully",
      customer: newCustomer,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

// GET - Get all Customers
CustomerRoute.get("/customers", async (req, res) => {
  try {
    const customers = await Customer.find({});
    res.status(200).json(customers);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch customers", error: err.message });
  }
});

module.exports = CustomerRoute;
