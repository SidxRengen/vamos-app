require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const taxiLocationSchema = new mongoose.Schema({
  ERickId: { type: Schema.Types.ObjectId, ref: "Driver", required: true }, //_id of driverSchema
  loc: { type: Number },
  lat: { type: Number },
  long: { type: Number },
  timestamp: { type: Date, default: Date.now },
  running: { type: Boolean, required: true, default: true },
  // runningStartTime: { type: Date }, // Track when running starts
  // dailyRunningDuration: { type: Number, default: 0 }, // Track total running duration for the day in seconds
});

const TaxiLocation = mongoose.model("TaxiLocation", taxiLocationSchema);
module.exports = TaxiLocation;
