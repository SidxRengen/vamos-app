require("dotenv").config();
const express = require("express");
const FromToRoute = express.Router();
const History = require("../schema/History");

FromToRoute.post("/", async (req, res) => {
  const { from, to, userId } = req.body;
  try {
    const userHistory = await History.findOne({ userId });
    console.log(userHistory);
    const history = {
      from,
      to,
      peeps,
    };
    userHistory.history.push(history);
    userHistory.save();
    res.send(userHistory);
  } catch (err) {
    console.log(err);
    res.sendStatus(400);
  }
});
FromToRoute.get("/", async (req, res) => {
  const {  userId } = req.body;
  // console.log(userId)
  try {
    const userHistory = await History.find({userId});
    res.send(userHistory);
  } catch (err) {
    console.log(err);
    res.sendStatus(400);
  }
});

module.exports = FromToRoute;
