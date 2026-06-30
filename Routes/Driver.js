require("dotenv").config();
const express = require("express");
const DriverRoute = express.Router();
const Driver = require("../schema/DriverSchema");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const TaxiLocation = require("../schema/TaxiLocation");
// Other required imports

DriverRoute.post("/signup", async (req, res) => {
  try {
    const requiredFields = [
      "name",
      "ERickNumber",
      "vehicleRegistrationNumber",
      "phoneNumber",
      "password",
      "UPI_Id",
    ];

    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required.`,
        });
      }
    }

    const erickNumber = Number(req.body.ERickNumber);
    if (!Number.isInteger(erickNumber) || erickNumber <= 0) {
      return res.status(400).json({
        success: false,
        message: "ERickNumber must be a valid positive number.",
      });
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
      ERickNumber: erickNumber,
      vehicleRegistrationNumber: req.body.vehicleRegistrationNumber,
      rating: Number(req.body.rating) || 5,
      numberOfTrips: Number(req.body.numberOfTrips) || 0,
      phoneNumber: req.body.phoneNumber,
      password: hashedPassword, // Save hashed password
      UPI_Id: req.body.UPI_Id,
    };

    const newDriver = new Driver(DriverJson);

    // Save the driver to the database
    await newDriver.save();
    const taxiloc = {
      ERickId: newDriver._id,
      running: false,
    };
    const newLoc = new TaxiLocation(taxiloc);
    await newLoc.save();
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
    const JWT_SECRET = process.env.SECRET;
    // Password is valid, generate JWT token
    const token = jwt.sign(
      {
        driverId: driver._id,
      },
      JWT_SECRET
    );

    // Return success response with token and driver info
    res.status(200).json({
      success: true,
      message: "Login successful.",
      token, // Include the token in the response
      driver,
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
DriverRoute.post("/is_running", async (req, res) => {
  try {
    const { ERickId } = req.body;

    const taxi = await TaxiLocation.findOne({ ERickId });

    if (!taxi) {
      return res.status(404).json({ response: "The taxi does not exist." });
    }
    // Respond with success
    return res.status(200).json({ response: taxi });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      response: "An error occurred while updating taxi status.",
      error: error.message,
    });
  }
});
DriverRoute.post("/running", async (req, res) => {
  try {
    const { ERickId, run } = req.body;

    const taxi = await TaxiLocation.findOne({ ERickId });

    if (!taxi) {
      return res.status(404).json({ response: "The taxi does not exist." });
    }

    // Update the running status
    await TaxiLocation.updateOne({ ERickId }, { running: run });

    // Respond with success
    return res
      .status(200)
      .json({ response: "Taxi status updated successfully." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      response: "An error occurred while updating taxi status.",
      error: error.message,
    });
  }
});
DriverRoute.post("/driver", async (req, res) => {
  const { id } = req.body;
  try {
    const user = await Driver.findById(id);
    res.status(200).send(user);
    return;
  } catch (error) {
    console.log(error);
  }
});
DriverRoute.post("/lang", async (req, res) => {
  const { id, lang } = req.body;

  // Check if the necessary fields are present
  if (!id || !lang) {
    return res.status(400).json({ error: "Driver ID and language are required." });
  }

  try {
    const user = await Driver.findById(id);

    if (!user) {
      return res.status(404).json({ error: "Driver not found." });
    }

    user.language = lang;
    
    await user.save();

    res.status(200).json({ message: "Language updated successfully.", user });
  } catch (error) {
    console.error("Error updating language:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});
module.exports = DriverRoute;
