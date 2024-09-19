require("dotenv").config();
const express = require("express");
const PaymentRoute = express.Router();
const crypto = require("crypto");
const axios = require("axios");
const Payment = require("../schema/PaymentSchema");
const User = require("../schema/UserSchema");

const PHONEPE_MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID;
const SALT_KEY = process.env.SALT_KEY;
const PHONEPE_BASE_URL = "https://api.phonepe.com/apis/hermes";
const FRONTEND_PORT = process.env.FRONTEND_PORT || "http://localhost:3000"; // Default fallback to localhost

// Function to create the payment order
const createOrder = async (req, res) => {
  const { user_id, charge } = req.body;

  try {
    if (!user_id || !charge) {
      return res.status(400).json({ error: "Invalid input!" });
    }

    // Ensure amount is in paise
    const amountInPaise = charge * 100;

    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const merchantTransactionId = crypto.randomBytes(10).toString("hex");

    const data = {
      merchantId: PHONEPE_MERCHANT_ID,
      merchantTransactionId,
      merchantUserId: user_id,
      name: user.username,
      amount: amountInPaise,
      redirectUrl: `${FRONTEND_PORT}/home?id=${merchantTransactionId}`,
      redirectMode: "GET",
      mobileNumber: user.phone,
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    const payloadString = JSON.stringify(data);
    const payloadBase64 = Buffer.from(payloadString).toString("base64");
    const stringToHash = payloadBase64 + "/pg/v1/pay" + SALT_KEY;
    const sha256 = crypto
      .createHash("sha256")
      .update(stringToHash)
      .digest("hex");
    const checksum = `${sha256}###1`;

    const options = {
      method: "POST",
      url: `${PHONEPE_BASE_URL}/pg/v1/pay`,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
      },
      data: {
        request: payloadBase64,
      },
    };

    // Make the API call to PhonePe
    const phonePeOrderResponse = await axios.request(options);

    // Save the payment details to the database
    const payment = new Payment({
      details: user_id,
      orderId: merchantTransactionId,
      amount: amountInPaise,
      currency: "INR",
      status: "created",
    });

    await payment.save();

    const paymentUrl =
      phonePeOrderResponse?.data?.data?.instrumentResponse?.redirectInfo?.url;

    if (paymentUrl) {
      return res.json({
        paymentUrl,
        orderId: merchantTransactionId,
      });
    } else {
      return res
        .status(400)
        .json({ error: "Failed to get payment URL from PhonePe" });
    }
  } catch (error) {
    console.error("Error creating order:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Function to verify payment status
const verifyPayment = async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    return res.status(400).json({ error: "Order ID is required" });
  }

  try {
    // Construct the string to hash as specified in the API documentation
    const stringToHash =
      `/pg/v1/status/${PHONEPE_MERCHANT_ID}/${orderId}` + SALT_KEY;
    const sha256 = crypto
      .createHash("sha256")
      .update(stringToHash)
      .digest("hex");
    const checksum = `${sha256}###1`; // Append key index

    const options = {
      method: "GET",
      url: `${PHONEPE_BASE_URL}/pg/v1/status/${PHONEPE_MERCHANT_ID}/${orderId}`,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
        "X-MERCHANT-ID": PHONEPE_MERCHANT_ID,
      },
    };

    // Check payment status with PhonePe
    const phonePeVerifyResponse = await axios.request(options);

    console.log("PhonePe verification response:", phonePeVerifyResponse.data);

    if (phonePeVerifyResponse.data.code === "PAYMENT_SUCCESS") {
      const payment = await Payment.findOne({ orderId });

      if (!payment) {
        console.error("Payment record not found for orderId:", orderId);
        return res.status(404).json({ error: "Payment record not found" });
      }

      payment.status = "completed";
      await payment.save();
      res.status(200).json({ success: true });
    } else {
      await updatePaymentStatus(orderId, "failed");
      res.status(400).json({ error: "Payment failed or invalid" });
    }
  } catch (error) {
    console.error("Error during payment verification:", error.message);
    res.status(500).json({ error: error });
  }
};

// Helper function to update the payment status in the database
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

// Route to create an order
PaymentRoute.post("/createOrder", createOrder);

// Route to verify a payment
PaymentRoute.post("/verifyPayment", verifyPayment);

module.exports = PaymentRoute;
