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
const cron = require("node-cron");
const Razorpay = require("razorpay");
const Payment = require("./schema/PaymentSchema");
const User = require("./schema/UserSchema");

// app.use(cookieParser());
// app.use(session({
//     secret: `${process.env.SECRET}`,
//     saveUninitialized:true,
//     resave:false
// }))

// Disconnect event;
const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors());
// app.use(
//   cors({
//     origin: `${process.env.FRONTEND_PORT}`,
//     credentials: true,
//   })
// );
// Configure CORS
const PORT = process.env.BACKEND_PORT || 5001;
const FRONTEND_URL = process.env.FRONTEND_PORT || "http://localhost:5173";

app.use(
  cors({
    origin: [FRONTEND_URL, "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true,
  })
);

const server = http.createServer(app);

const io = socketIo(server, {
  path: "/driver/socket.io",
  cors: {
    origin: [FRONTEND_URL, "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("New taxi connected");

  // Listen for location updates from taxi
  socket.on("data", async (data) => {
    // console.log(data);
    // console.log("Taxi location update received:", data);

    // Save taxi location to database
    let lat = [
      29.8717137, 29.87145722, 29.87114618, 29.87090678, 29.87067252,
      29.86972005, 29.86839243, 29.86847592, 29.86979018, 29.86678311,
      29.86858975, 29.8694202, 29.87028939, 29.86838187, 29.86872941,
      29.86757302, 29.86664112, 29.86567636, 29.86496993, 29.86328363,
      29.86459086, 29.86481015, 29.86353484, 29.86255724, 29.86286063,
      29.8621441, 29.86278818, 29.86292133, 29.8629636, 29.86233426,
      29.86160886, 29.86304042, 29.86231007, 29.86301369, 29.86204081,
      29.86211213, 29.861144494, 29.86239868, 29.86276995, 29.8630265,
      29.86408467, 29.86442412, 29.86410138, 29.86415842, 29.86510732,
      29.86407227, 29.86400034, 29.8637763, 29.86407069, 29.86341431,
      29.86247287, 29.86202321, 29.86247968, 29.86414982, 29.86314103,
      29.86411965, 29.86259293, 29.86442294, 29.86454176, 29.86321104,
      29.86425147, 29.86689942, 29.86469712, 29.86558525, 29.86612319,
      29.86755409, 29.8679147, 29.86850883, 29.86672368, 29.86753963,
      29.86334029, 29.86595909, 29.86413607, 29.86558264, 29.86502058,
      29.86383449, 29.86600499, 29.86794874, 29.86819505, 29.86829391,
    ];

    let log = [
      77.89487572, 77.89494066, 77.89500536, 77.89504486, 77.89509651,
      77.89565422, 77.895866, 77.8967253, 77.89678456, 77.89663509, 77.8978806,
      77.8976748, 77.89798751, 77.89893081, 77.89956261, 77.90048432,
      77.90020537, 77.90050033, 77.90084159, 77.90278673, 77.90033519,
      77.90052852, 77.90005088, 77.90005946, 77.89995187, 77.90002966,
      77.89964855, 77.89887606, 77.89816419, 77.89783133, 77.89867759,
      77.89719815, 77.89679487, 77.89690114, 77.8960791, 77.89632157,
      77.89559555, 77.89458058, 77.89525809, 77.89664951, 77.89534846,
      77.89537786, 77.89665729, 77.89417654, 77.89346992, 77.89870352,
      77.89691001, 77.89792189, 77.89652306, 77.89861472, 77.89365111,
      77.89353933, 77.89285883, 77.89438598, 77.8952815, 77.89582472,
      77.89191551, 77.89184694, 77.89126824, 77.89181694, 77.8927886,
      77.89078379, 77.89084393, 77.8917168, 77.8910982, 77.8907471, 77.89055808,
      77.8902373, 77.89455499, 77.89398321, 77.8937907, 77.89515705, 77.8949395,
      77.89538777, 77.89542133, 77.89384991, 77.89333692, 77.89383671,
      77.89457378, 77.89508233,
    ];

    let auto_lat = data.latitude;
    let auto_log = data.longitude;
    const toRadians = (degree) => {
      let one_deg = Math.PI / 180;
      return one_deg * degree;
    };
    const distance = (lat1, long1, lat2, long2) => {
      lat1 = toRadians(lat1);
      long1 = toRadians(long1);
      lat2 = toRadians(lat2);
      long2 = toRadians(long2);
      let dlong = long2 - long1;
      let dlat = lat2 - lat1;
      let ans =
        Math.pow(Math.sin(dlat / 2), 2) +
        Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin(dlong / 2), 2);
      ans = 2 * Math.asin(Math.sqrt(ans));
      let R = 6371;
      ans = ans * R;
      return ans;
    };
    let final = 100000000;
    let ind = -1;
    for (let i = 0; i < lat.length; i++) {
      let ans = distance(lat[i], log[i], auto_lat, auto_log);
      if (final > ans) {
        final = ans;
        ind = i;
      }
    }
    try {
      const taxi = await TaxiLocation.findOne({ ERickId: data.ERickId });

      if (taxi) {
        // if (taxi.running && !data.running) {
        //   // Driver is stopping running, calculate the duration
        //   const runningDuration = (Date.now() - taxi.runningStartTime) / 1000; // in seconds
        //   taxi.dailyRunningDuration += runningDuration;
        //   taxi.running = false;
        // } else if (!taxi.running && data.running) {
        //   // Driver is starting running
        //   taxi.runningStartTime = Date.now();
        //   taxi.running = true;
        // }

        // Update location and save changes
        taxi.loc = ind;
        taxi.lat = data.latitude;
        taxi.long = data.longitude;
        await taxi.save();

        // console.log("Taxi location updated:", taxi);
      }

      // Emit the updated ride and location data to clients
      const rides = await currentRides.find().populate({
        path: "userId",
        select: "username email phone",
      });
      io.emit("current_rides", rides);
      const rides1 = await pendingRides.find().populate({
        path: "userId",
        select: "username email phone",
      });
      console.log(rides1);
      io.emit("pending_rides", rides1);

      const rides2 = await History.find().populate("driver_details", "userId");
      io.emit("history", rides2);

      const taxiLoc = await TaxiLocation.find();
      io.emit("taxi_location", taxiLoc);
    } catch (err) {
      console.error("Error updating taxi location:", err);
    }
  });
});

app.use("/auth", AuthRoute);
app.use("/from-to", FromToRoute);
app.use("/drivers", DriverRoute);
app.use("/path", PathRoute);
app.use("/admin", AdminRoute);
app.use("/dashboard", DashboardRoute);
app.use("/payment", PaymentRoute);

app.get("/", (req, res) => {
  res.send({ home: "True" }).status(200);
});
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
server.listen(PORT, () => {
  console.log(`WebSocket server running on ws://localhost:${PORT}/socket.io`);
});

// Reset daily running duration at midnight
// cron.schedule("0 0 * * *", async () => {
//   await TaxiLocation.updateMany({}, { dailyRunningDuration: 0 });
//   console.log("Daily running duration reset at midnight");
// });
// app.listen(process.env.BACKEND_PORT, () => {
//   console.log(`listening!`);
// });

module.exports = app;
