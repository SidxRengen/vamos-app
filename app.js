require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
// const cookieParser = require('cookie-parser')
// const session = require('express-session')
const http = require("http");
const socketIo = require("socket.io");
// const WebSocket = require("ws");
const mongoose = require("mongoose");
const FromToRoute = require("./Routes/FromTo");
const TaxiLocation = require("./schema/TaxiLocation");
mongoose.set("strictQuery", false);
mongoose
  .connect(process.env.MONGO_URL, {
    useUnifiedTopology: true,
    useNewUrlParser: true,
  })
  .then(() => {
    console.log("db connected!");
  })
  .catch((err) => console.error("MongoDB connection error:", err));
const AuthRoute = require("./Routes/Auth");
const DriverRoute = require("./Routes/Driver");
const PathRoute = require("./Routes/Path");
const currentRides = require("./schema/CurrentRides");
const Driver = require("./schema/DriverSchema");
const pendingRides = require("./schema/PendingRides");
const History = require("./schema/History");
const AdminRoute = require("./Routes/Admin");
const { DashboardRoute } = require("./Routes/Dashboard");
const PaymentRoute = require("./Routes/Payment");
const CustomerRoute = require("./Routes/Customer");
const BookingRoute = require("./Routes/Booking");
const cron = require("node-cron");
const Razorpay = require("razorpay");
const Payment = require("./schema/PaymentSchema");
const User = require("./schema/UserSchema");
const { WhatsAppMessage } = require("./Routes/WhatsAppMessage");
const Booking = require("./schema/BookingSchema");
const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors());
const PORT = process.env.BACKEND_PORT || 5001;
const FRONTEND_URL = process.env.FRONTEND_PORT || "http://localhost:5173";

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true,
  })
);

const server = http.createServer(app);

const io = socketIo(server, {
  path: "/driver/socket.io",
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", async (socket) => {
  console.log("New taxi connected");
  socket.on("data", async (data) => {
    try {
      const taxi = await TaxiLocation?.findOne({ ERickId: data.ERickId });

      if (taxi) {
        taxi.lat = data.latitude;
        taxi.long = data.longitude;
        await taxi.save();
      }
    } catch (err) {
      console.error("Error updating taxi location:", err);
    }
  });
  const taxiLoc = await TaxiLocation?.find()?.populate("ERickId");
  io.emit("taxi_location", taxiLoc);
  const bookings = await Booking.find().populate("driver_details");
  io.emit("bookings", bookings);
});

app.use("/auth", AuthRoute);
app.use("/from-to", FromToRoute);
app.use("/drivers", DriverRoute);
app.use("/path", PathRoute);
app.use("/admin", AdminRoute);
app.use("/dashboard", DashboardRoute);
app.use("/whatsapp", WhatsAppMessage);
app.use("/payment", PaymentRoute);
app.use("/customer", CustomerRoute);
app.use("/booking", BookingRoute);

app.get("/", (req, res) => {
  res.send({ home: "True" }).status(200);
});
server.listen(PORT, () => {
  console.log(`WebSocket server running on ws://localhost:${PORT}/socket.io`);
});
module.exports = app;
// const GUPSHUP_API_URL = process.env.GUPSHUP_API_URL;
// const GUPSHUP_API_KEY = process.env.GUPSHUP_API_KEY;

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET,
// });

// const sendPaymentLinks = async () => {
//   try {
//     const startOfWeek = new Date();
//     startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

//     const endOfWeek = new Date();
//     endOfWeek.setDate(endOfWeek.getDate() - endOfWeek.getDay() + 6);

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

//       // Fetch the user's phone number based on userId
//       const user = await User.findById(userId);
//       if (!user || !user.phone) {
//         console.log(`User ${userId} does not have a valid phone number.`);
//         continue;
//       }
//       const userPhoneNumber = user.phone;

//       // Create Razorpay order
//       const razorpayOrder = await razorpay.orders.create({
//         amount: totalAmount * 100,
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
//           receiver: userPhoneNumber,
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

//       console.log(`Payment link sent to user ${userPhoneNumber}`);
//     }
//   } catch (error) {
//     console.error("Error sending payment links:", error);
//   }
// };

// Schedule the task to run every Monday at 00:00
// cron.schedule("0 0 * * 1", () => {
//   console.log("Running weekly payment link function...");
//   sendPaymentLinks();
// });

// Reset daily running duration at midnight
// cron.schedule("0 0 * * *", async () => {
//   await TaxiLocation.updateMany({}, { dailyRunningDuration: 0 });
//   console.log("Daily running duration reset at midnight");
// });
// app.listen(process.env.BACKEND_PORT, () => {
//   console.log(`listening!`);
// });
