require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const DriverSchema = new Schema({
  name: { type: String, required: true },
  ERickNumber: { type: Number, required: true },
  vehicleRegistrationNumber: { type: Number, required: true },
  rating: { type: Number,  default: 5 },
  numberOfTrips: { type: Number,  default: 0 },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
});

const Driver = mongoose.model("Driver", DriverSchema);
module.exports = Driver;
