require("dotenv").config();
const express = require("express");
// const axios = require("axios");
// const History = require("../schema/History");
// const Payment = require("../schema/PaymentSchema");
const WhatsAppMessage = express.Router();
// const GUPSHUP_API_URL = "https://api.gupshup.io/sm/api/v1/msg";
const GUPSHUP_API_KEY = process.env.GUPSHUP_API_KEY;
// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET,
// });

// const sendPaymentLinks = async () => {
//   try {
//     const startOfWeek = new Date();
//     startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Start of the week

//     const endOfWeek = new Date();
//     endOfWeek.setDate(endOfWeek.getDate() - endOfWeek.getDay() + 6); // End of the week

//     // Aggregate rides for the week
//     const weeklyRides = await History.aggregate([
//       {
//         $match: {
//           date: { $gte: startOfWeek, $lte: endOfWeek },
//         },
//       },
//       {
//         $group: {
//           _id: "$userId",
//           totalAmount: { $sum: "$charge" },
//         },
//       },
//     ]);

//     for (const ride of weeklyRides) {
//       const userId = ride._id;
//       const totalAmount = ride.totalAmount;

//       // Create Razorpay order
//       const razorpayOrder = await razorpay.orders.create({
//         amount: totalAmount * 100, // amount in paise
//         currency: "INR",
//         receipt: `receipt_${userId}_${Date.now()}`,
//       });

//       const payment = new Payment({
//         details: userId,
//         orderId: razorpayOrder.id,
//         amount: razorpayOrder.amount,
//         currency: razorpayOrder.currency,
//         receipt: razorpayOrder.receipt,
//       });

//       await payment.save();

//       // Send payment link via WhatsApp using Gupshup
//       const message = `Hello, your weekly ride charges are ₹${totalAmount}. Please complete your payment using the following link: ${process.env.PAYMENT_URL}${razorpayOrder.id}`;

//       await axios.post(
//         GUPSHUP_API_URL,
//         {
//           sender: process.env.WHATSAPP_SENDER_ID,
//           receiver: userId,
//           message: {
//             type: "text",
//             text: message,
//           },
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${GUPSHUP_API_KEY}`,
//           },
//         }
//       );

//       console.log(`Payment link sent to user ${userId}`);
//     }
//   } catch (error) {
//     console.error("Error sending payment links:", error);
//   }
// };
const sendWhatsAppMessage = (phoneNumber, message) => {
  const url = `https://api.gupshup.io/sm/api/v1/msg`;
  const headers = {
    apikey: GUPSHUP_API_KEY,
    "Content-Type": "application/x-www-form-urlencoded",
  };

  const data = `channel=whatsapp&source=${15557113097}&destination=${phoneNumber}&message=${encodeURIComponent(
    message
  )}&src.name=VAMOS MOBILTY`;

  return axios.post(url, data, { headers });
};

const webhook = async () => {
  const message = req.body;

  const phoneNumber = message.sender.phone;
  const text = message.message.text;

  // Process the ride booking request
  const rideDetails = parseMessageForRide(text); // Function to extract ride info

  // Call your backend booking system to process the ride request
  bookRide(phoneNumber, rideDetails).then((response) => {
    // Respond to WhatsApp user via Gupshup API
    sendWhatsAppMessage(phoneNumber, `Your ride has been booked: ${response}`);
  });

  // Respond to Gupshup
  res.sendStatus(200);
};
WhatsAppMessage.post("/webhook", webhook);
module.exports = { WhatsAppMessage };
