require("dotenv").config();
const express = require("express");
const DriverRoute = express.Router();
const Driver = require("../schema/DriverSchema");

const bcrypt = require("bcrypt");
const TaxiLocation = require("../schema/TaxiLocation");
// Other required imports

DriverRoute.post("/signup", async (req, res) => {
  try {
    // Check if any required field is missing
    const requiredFields = [
      "name",
      "ERickNumber",
      "vehicleRegistrationNumber",
      "rating",
      "numberOfTrips",
      "phoneNumber",
      "password",
    ];
    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required.`,
        });
      }
    }

    const isDriverExist = await Driver.findOne({
      phoneNumber: req.body.phoneNumber,
    });
    if (isDriverExist) {
      return res.status(404).json({
        message: "Driver with this phone number already exists.",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    // Create a new driver instance
    const DriverJson = {
      name: req.body.name,
      ERickNumber: parseInt(req.body.ERickNumber),
      vehicleRegistrationNumber: parseInt(req.body.vehicleRegistrationNumber),
      rating: parseInt(req.body.rating),
      numberOfTrips: parseInt(req.body.numberOfTrips),
      phoneNumber: req.body.phoneNumber,
      password: hashedPassword, // Save hashed password
    };

    const newDriver = new Driver(DriverJson);

    // Save the driver to the database
    await newDriver.save();

    // Return success response
    res.status(201).json({
      success: true,
      message: DriverJson,
    });
  } catch (error) {
    // Handle errors
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error saving driver information.",
      error: error.message,
    });
  }
});

// Login route
DriverRoute.post("/login", async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    // Find the driver by phone number
    const driver = await Driver.findOne({ phoneNumber });

    // Check if the driver exists
    if (!driver) {
      return res.status(404).json({
        message: "Driver with this phone number does not exist.",
      });
    }

    // Compare the provided password with the hashed password
    const isPasswordValid = await bcrypt.compare(password, driver.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid password.",
      });
    }

    // Password is valid, return success response
    res.status(200).json({
      success: true,
      message: "Login successful.",
      driver: {
        name: driver.name,
        ERickNumber: driver.ERickNumber,
        vehicleRegistrationNumber: driver.vehicleRegistrationNumber,
        rating: driver.rating,
        numberOfTrips: driver.numberOfTrips,
        phoneNumber: driver.phoneNumber,
      },
    });
  } catch (error) {
    // Handle errors
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error during login.",
      error: error.message,
    });
  }
});

DriverRoute.get("/allDrivers", async (req, res) => {
  try {
    const Drivers = await Driver.find();
    if (Drivers) {
      return res.json(Drivers);
    }
    return res.send("hello");
  } catch (error) {
    console.log(error);
  }
});

DriverRoute.post("/running", async (req, res) => {
  try {
    const { ERickNumber, run } = req.body;
    const Taxi = await TaxiLocation.findOne({ ERickNumber: ERickNumber });
    if (Taxi) {
      Taxi.running = run;
      return res.status(200);
    } else {
      return res.send({ response: "The taxiNumber not exits" });
    }
  } catch (error) {
    console.log(error);
  }
});

module.exports = DriverRoute;
