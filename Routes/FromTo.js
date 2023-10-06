require("dotenv").config();
const express = require("express");
const FromToRoute = express.Router();
const History = require("../schema/History");

FromToRoute.post("/", async (req, res) => {
  const { from, to, userId, peeps } = req.body;
  try {
    const userHistory = await History.findOne({ _id: userId });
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

module.exports = FromToRoute;
