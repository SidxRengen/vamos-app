require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const taxiLocationSchema = new mongoose.Schema({
  ERickNumber: { type: Number, required: true },
  latitude: Number,
  longitude: Number,
  timestamp: { type: Date, default: Date.now },
});

const TaxiLocation = mongoose.model("TaxiLocation", taxiLocationSchema);
