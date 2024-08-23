require("dotenv").config();
const mongoose = require("mongoose");
const TaxiLocation = require("./TaxiLocation");
const { Schema } = mongoose;

const DriverSchema = new Schema({
  name: { type: String, required: true },
  ERickNumber: { type: Number, required: true },
  vehicleRegistrationNumber: { type: Number, required: true },
  rating: { type: Number,  default: 5 },
  numberOfTrips: { type: Number,  default: 0 },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
  dailyRunningDuration: { type: Number, default: 0 }, // Store daily running duration
});
TaxiLocation.schema.pre("save", async function (next) {
  if (this.isModified("running")) {
    if (!this.running) {
      const duration =
        (this.runningStopTime - this.runningStartTime) / 1000;

      await Driver.findByIdAndUpdate(this.ERickId, {
        $inc: { dailyRunningDuration: duration },
      });
    }
  }
  next();
});
const Driver = mongoose.model("Driver", DriverSchema);
module.exports = Driver;
