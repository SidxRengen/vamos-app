require("dotenv").config();
const mongoose = require("mongoose");
const TaxiLocation = require("./TaxiLocation");
const { Schema } = mongoose;

const BookingSchema = new Schema({
  Name: { type: String, required: true },
  ShopName: { type: String, required: true },
  PhoneNumber: { type: String, required: true },
  Pickup: { type: String, required: true },
  Dropoff: { type: String, required: true },
  TimeOfPickup: { type: Date, required: true },
  SpecialReq: { type: String, required: true, default: "None" },
  Mode: { type: String, required: true },
  Price: { type: Number },
  Status: { type: String, default: "Pending" },
  driver_details: {
    type: Schema.Types.ObjectId,
    ref: "Driver",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
const Booking = mongoose.model("Booking", BookingSchema);
module.exports = Booking;
