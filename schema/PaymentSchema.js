import dotenv from "dotenv";
dotenv.config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const PaymentSchema = new Schema({
  details: { type: Schema.Types.ObjectId, ref: "User" },
  orderId: {
    type: String,
    required: true,
    unique: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    required: true,
  },
  receipt: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["created", "paid", "failed", "cancelled"],
    default: "created",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});
PaymentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const Payment = mongoose.model("Payment", PaymentSchema);
module.exports = Payment;
