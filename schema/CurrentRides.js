require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const CurrentRides = new Schema({
  userId: { type: String, required: true },
  date: {
    type: Date,
    default: Date.now,
  },
  driver_details: {
    type: Schema.Types.ObjectId,
    ref: "Driver",
  },
  from: {
    type: String,
  },
  to: {
    type: String,
  },
  peeps: {
    type: String,
    default: 1,
  },
  distance: {
    type: Number,
  },
  charge: {
    type: Number,
  },
  arrival: {
    type: Number,
  },
  driver_details: {
    type: String,
  },
  otp: {
    type: String,
  },
});

const currentRides = mongoose.model("CurrentRides", CurrentRides);
module.exports = currentRides;
