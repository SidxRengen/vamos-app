require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const CustomerSchema = new Schema({
  Name: { type: String, required: true },
  PhoneNumber: { type: String, required: true },
  ShopName: { type: String, required: true },
  Address: { type: String, required: true },
  ride: { type: String, required: true },
  lat: { type: String },
  long: { type: String },
});
const Customer = mongoose.model("Customer", CustomerSchema);
module.exports = Customer;
