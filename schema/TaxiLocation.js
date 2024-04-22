require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const taxiLocationSchema = new mongoose.Schema({
  ERickId: { type: String, required: true },
  loc: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  running: { type: Boolean, required: true, default: true },
});

const TaxiLocation = mongoose.model("TaxiLocation", taxiLocationSchema);
module.exports = TaxiLocation;
