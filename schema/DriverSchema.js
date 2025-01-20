require("dotenv").config();
const mongoose = require("mongoose");
const TaxiLocation = require("./TaxiLocation");
const { Schema } = mongoose;

const DriverSchema = new Schema({
  name: { type: String, required: true },
  ERickNumber: { type: Number, required: true },
  vehicleRegistrationNumber: { type: String, required: true },
  rating: { type: Number, default: 5 },
  numberOfTrips: { type: Number, default: 0 },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
  UPI_Id: { type: String, required: true },
  language: { type: String, default: "english" },
  SpecialReq: { type: String, required: true, default: "None" },
  // dailyRunningDuration: { type: Number, default: 0 },
});
const Driver = mongoose.model("Driver", DriverSchema);
module.exports = Driver;
