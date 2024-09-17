require("dotenv").config();
const express = require("express");
const PaymentRoute = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const Payment = require("../schema/PaymentSchema");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (req, res) => {
  const { user_id, charge } = req.body;

  try {
    if (!user_id) {  
      res.status(400).send("Invalid user!");
      return;
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: charge,
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    });

    const payment = new Payment({
      details: user_id,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt,
      status: "created",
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
      const payment = await Payment.findOne({ orderId });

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
    await updatePaymentStatus(orderId, "failed");
    res.status(400).json({ error: "Invalid signature" });
  }
};

const updatePaymentStatus = async (orderId, status) => {
  try {
    const payment = await Payment.findOne({ orderId });

    if (payment) {
      payment.status = status;
      await payment.save();
    }
  } catch (error) {
    console.error(`Error updating payment status to ${status}:`, error.message);
  }
};

PaymentRoute.post("/createOrder", createOrder);
PaymentRoute.post("/verifyPayment", verifyPayment);

module.exports = PaymentRoute;