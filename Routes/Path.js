require("dotenv").config();
const express = require("express");
const PathRoute = express.Router();
const speakeasy = require("speakeasy");
const currentRides = require("../schema/CurrentRides");
const History = require("../schema/History");
const Driver = require("../schema/DriverSchema");

//user
PathRoute.post("/pending", async (req, res) => {
  try {
    const { from, to, userId } = await req.body;
    const secret = speakeasy.generateSecret({ length: 20 });
    const code = speakeasy.totp({
      secret: secret.base32,
      encoding: "base32",
    });
    id = "121";
    const driver_details = await Driver.findById(id).populate();
    console.log(ab.value);
    const response = {
      userId,
      charge: 111,
      arrival: 2,
      driver_details: driver_details,
      otp: code,
      from,
      to,
      date: new Date(),
    };
    try {
      if (code) {
        const ride = await currentRides.create(response);
        ride.save();
        res.send(ride);
      }
    } catch (error) {
      console.lof(error);
    }
  } catch (error) {
    console.log(error);
    res.sendStatus(400);
  }
});

//driver
PathRoute.post("/complete", async (req, res) => {
  try {
    const { userId, Id, otp } = await req.body;
    try {
      if (await currentRides.findById(Id)) {
        const ride = await currentRides.findById(Id);
        if (ride.otp == otp && ride.userId == userId) {
          await currentRides.findByIdAndDelete(Id);
          if (await History.find({ userId: userId })) {
            const userHistory = await History.find({ userId: userId });
            userHistory.push({
              date: ride.date,
              from: ride.from,
              to: ride.to,
              peeps: ride.peeps,
            });
            res.send(userHistory);
          } else {
            const completedride = await History.create({
              userId: userId,
              history: [
                ...history,
                {
                  date: ride.date,
                  from: ride.from,
                  to: ride.to,
                  peeps: ride.peeps,
                  driver_details: ride.driver_details,
                },
              ],
            });
            res.send(completedride);
          }
          res.sendStatus(200);
        }
      } else {
        res.send("not found");
      }
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
    res.sendStatus(400);
  }
});

module.exports = PathRoute;
