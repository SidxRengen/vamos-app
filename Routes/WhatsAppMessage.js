require("dotenv").config();
const express = require("express");
const axios = require("axios");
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
// Function to send WhatsApp message via Gupshup API
const sendWhatsAppMessage = (phoneNumber, message) => {
  const url = `https://api.gupshup.io/sm/api/v1/msg`;
  const headers = {
    apikey: GUPSHUP_API_KEY, // Ensure this is defined in your environment
    "Content-Type": "application/x-www-form-urlencoded",
  };

  // If your source number is static, you can leave it as is. 
  const data = `channel=whatsapp&source=${15557113097}&destination=${phoneNumber}&message=${encodeURIComponent(
    message
  )}&src.name=VAMOS MOBILITY`;

  // Return axios POST request to send the message
  return axios.post(url, data, { headers });
};

// Webhook to handle incoming WhatsApp messages
const webhook = async (req, res) => {
  try {
    const message = req.body;

    const phoneNumber = message.sender.phone;
    const text = message.message.text;

    // Process the ride booking request
    const rideDetails = parseMessageForRide(text); // Ensure this function is defined

    // Call your backend booking system to process the ride request
    const response = await bookRide(phoneNumber, rideDetails); // Ensure this function is defined

    // Respond to WhatsApp user via Gupshup API
    await sendWhatsAppMessage(phoneNumber, `Your ride has been booked: ${response}`);

    // Respond to Gupshup webhook with success
    res.sendStatus(200);
  } catch (error) {
    console.error("Error handling webhook:", error);

    // Respond with 500 status code if there's an error
    res.sendStatus(500);
  }
};

// Route to handle webhook for incoming WhatsApp messages
WhatsAppMessage.post("/webhook", webhook);
module.exports = { WhatsAppMessage };
