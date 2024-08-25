import dotenv from "dotenv";
dotenv.config();
const express = require("express");
const FromToRoute = express.Router();
const History = require("../schema/History");

FromToRoute.post("/userHistory", async (req, res) => {
  const { Id } = req.body;
  try {
    const userHistory = await History.find({ userId: Id }).populate({
      path: "driver_details",
      select: "name",
    });
    console.log(userHistory);
    res.send(userHistory);
  } catch (err) {
    console.log(err);
    res.sendStatus(400);
  }
});

FromToRoute.post("/driverHistory", async (req, res) => {
  const { Id } = req.body;
  try {
    const userHistory = await History.find({ driver_details: Id }).populate({
      path: "userId",
      select: "username email phone",
    });
    console.log(userHistory);
    res.send(userHistory);
  } catch (err) {
    console.log(err);
    res.sendStatus(400);
  }
});
module.exports = FromToRoute;
