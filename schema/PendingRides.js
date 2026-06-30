require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const PendingRides = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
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
  pickupLocation: {
    address: { type: String },
    lat: { type: Number },
    lng: { type: Number },
  },
  dropoffLocation: {
    address: { type: String },
    lat: { type: Number },
    lng: { type: Number },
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
  otp: {
    type: String,
  },
  shortest_path: {
    type: Array,
  },
});

const pendingRides = mongoose.model("PendingRides", PendingRides);
module.exports = pendingRides;
