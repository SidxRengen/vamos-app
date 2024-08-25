import dotenv from "dotenv";
dotenv.config();
const express = require("express");
const PaymentRoute = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const History = require("../schema/History");
const Payment = require("../schema/PaymentSchema");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (req, res) => {
  const { history_id } = req.body;

  try {
    const ride_details = await History.findById(history_id);

    const razorpayOrder = await razorpay.orders.create({
      amount: ride_details?.charge * 100,
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    });
    const payment = new Payment({
      details: history_id,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt,
    });

    await payment.save();
    res.json({
      id: payment.orderId,
      currency: payment.currency,
      amount: payment.amount,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const verifyPayment = async (req, res) => {
  const { orderId, paymentId, signature } = req.body;

  const generatedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (generatedSignature === signature) {
    try {
      const payment = await Payment.findOne({ orderId, paymentId });

      if (!payment) {
        return res.status(404).json({ error: "Payment record not found" });
      }

      payment.status = "completed";
      await payment.save();

      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  } else {
    res.status(400).json({ error: "Invalid signature" });
  }
};

PaymentRoute.post("/createOrder", createOrder);
PaymentRoute.post("/verifyPayment", verifyPayment);

module.exports = PaymentRoute;
