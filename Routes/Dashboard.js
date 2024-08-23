require("dotenv").config();
const express = require("express");
const Driver = require("../schema/DriverSchema");
const History = require("../schema/History");
const TaxiLocation = require("../schema/TaxiLocation");
const User = require("../schema/UserSchema");
const DashboardRoute = express.Router();
const cron = require("node-cron");

const getDriverDaywiseData = async (req, res) => {
  const { driverId } = req.params;
  const { date } = req.query; // Date can be passed as a query parameter

  try {
    // Fetch ride data
    const rides = await History.find({
      driver_details: driverId,
      date: {
        $gte: new Date(new Date(date).setHours(0, 0, 0)),
        $lt: new Date(new Date(date).setHours(23, 59, 59)),
      },
    });

    const onlineDuration = await TaxiLocation.aggregate([
      { $match: { ERickId: driverId } },
      {
        $group: {
          _id: "$ERickId",
          totalDuration: { $sum: "$running" },
        },
      },
    ]);
    const driver = await Driver.findById(driverId).select("name phoneNumber");

    res.status(200).json({
      driver,
      numberOfRides: rides.length,
      onlineDuration: onlineDuration[0]?.totalDuration || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching driver data", error });
  }
};
const getCustomerWeekwiseData = async (req, res) => {
  const { customerId } = req.params;
  const { startDate } = req.query;

  if (!customerId || !startDate) {
    return res.status(400).json({ message: "Missing required parameters" });
  }

  try {
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return res.status(400).json({ message: "Invalid startDate format" });
    }

    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    const rides = await History.find({
      userId: customerId,
      date: { $gte: start, $lt: end },
    }).populate("driver_details", "name phoneNumber");

    // Fetch user info
    const user = await User.findById(customerId).select("username email phone");

    res.status(200).json({
      user,
      numberOfRides: rides.length,
      rides,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching customer data", error });
  }
};

DashboardRoute.get("/customers/weekwise/:customerId", getCustomerWeekwiseData);
DashboardRoute.post("/drivers/daywise/:driverId", getDriverDaywiseData);

DashboardRoute.get("/drivers/:driverId/daily-duration", async (req, res) => {
  try {
    const { driverId } = req.params;
    const locationData = await TaxiLocation.findOne({ ERickId: driverId });

    res.status(200).json({
      dailyRunningDuration: locationData.dailyRunningDuration,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching daily running duration" });
  }
});

DashboardRoute.get("/allUsers", async (req, res) => {
  try {
    const data = await User.find();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching daily running duration" });
  }
});
module.exports = { DashboardRoute };
