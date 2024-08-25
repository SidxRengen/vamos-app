import dotenv from "dotenv";
dotenv.config();
const express = require("express");
const Driver = require("../schema/DriverSchema");
const History = require("../schema/History");
const TaxiLocation = require("../schema/TaxiLocation");
const User = require("../schema/UserSchema");
const DashboardRoute = express.Router();
const cron = require("node-cron");

const getAllDriversDaywiseData = async (req, res) => {
  const { date } = req.body;
  console.log(date);
  try {
    const startOfDay = new Date(new Date(date).setHours(0, 0, 0));
    const endOfDay = new Date(new Date(date).setHours(23, 59, 59));

    const ridesData = await History.aggregate([
      {
        $match: {
          date: {
            $gte: startOfDay,
            $lt: endOfDay,
          },
        },
      },
      {
        $group: {
          _id: "$driver_details",
          numberOfRides: { $sum: 1 },
        },
      },
    ]);

    // const onlineDurations = await TaxiLocation.aggregate([
    //   {
    //     $match: { date: { $gte: startOfDay, $lt: endOfDay } },
    //   },
    //   {
    //     $group: {
    //       _id: "$ERickId",
    //       totalDuration: { $sum: "$running" },
    //     },
    //   },
    // ]);

    const driverIds = ridesData.map((ride) => ride._id);
    const drivers = await Driver.find({ _id: { $in: driverIds } }).select(
      "name phoneNumber"
    );

    const result = drivers.map((driver) => {
      const rideInfo = ridesData.find(
        (ride) => ride._id.toString() === driver._id.toString()
      );
      // const onlineDuration = onlineDurations.find(
      //   (duration) => duration._id.toString() === driver._id.toString()
      // );

      return {
        driver: {
          name: driver.name,
          phoneNumber: driver.phoneNumber,
        },
        numberOfRides: rideInfo ? rideInfo.numberOfRides : 0,
        // onlineDuration: onlineDuration ? onlineDuration.totalDuration : 0,
      };
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: "Error fetching drivers' data", error });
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
DashboardRoute.post("/drivers/daywise", getAllDriversDaywiseData);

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
