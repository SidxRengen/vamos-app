require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const taxiLocationSchema = new mongoose.Schema({
  ERickId: { type: String, required: true }, //_id of driverSchema
  loc: { type: Number },
  lat: { type: Number },
  long: { type: Number },
  timestamp: { type: Date, default: Date.now },
  running: { type: Boolean, required: true, default: true },
});

const TaxiLocation = mongoose.model("TaxiLocation", taxiLocationSchema);
module.exports = TaxiLocation;
