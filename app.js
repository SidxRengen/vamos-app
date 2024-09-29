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
const { WhatsAppMessage } = require("./Routes/WhatsAppMessage");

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
    origin: [FRONTEND_URL, "http://localhost:5173","https://api.gupshup.io"],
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
      29.871713700618, 29.871457215497, 29.871146184995, 29.870906776732,
      29.87067252458, 29.869720045005, 29.868392433161, 29.868475923708,
      29.869790183673, 29.866783107306, 29.868589745322, 29.869420198497,
      29.870289389448, 29.868381869396, 29.868729408453, 29.867573015704,
      29.866641120852, 29.865676357022, 29.864969925595, 29.863283630514,
      29.86459086464, 29.864810151933, 29.863534844095, 29.862557237059,
      29.862860627732, 29.86214410335, 29.862788179653, 29.862921326866,
      29.86296360013, 29.862334260304, 29.861608857143, 29.863040421513,
      29.862310072116, 29.863013686844, 29.862040809636, 29.862112130393,
      29.861144494242, 29.862398684098, 29.862769951162, 29.863026502375,
      29.864084665542, 29.864424119326, 29.864101378117, 29.864158420772,
      29.865107323783, 29.864072272567, 29.864000343569, 29.863776295475,
      29.864070691662, 29.863414314835, 29.862472872246, 29.862023206381,
      29.862479681609, 29.864149815058, 29.863141030956, 29.864119647136,
      29.862592926678, 29.864422941955, 29.864541760629, 29.863211037126,
      29.864251472376, 29.866899416684, 29.864697117799, 29.865585253177,
      29.866123191465, 29.867554091241, 29.867914701798, 29.868508826579,
      29.866723676772, 29.867539625625, 29.863340289496, 29.865959091736,
      29.86413606577, 29.865582638626, 29.86502058338, 29.863834489898,
      29.866004985887, 29.86794873629, 29.868195053638, 29.868293906044,
    ];

    let log = [
      77.8948757186614, 77.8949406593329, 77.8950053600455, 77.8950448561043,
      77.8950965083607, 77.895654217152, 77.8958660020834, 77.8967253048798,
      77.8967845588714, 77.8966350923205, 77.8978805962357, 77.8976748035956,
      77.8979875056736, 77.898930805967, 77.8995626080378, 77.9004843231086,
      77.9002053733711, 77.9005003253582, 77.9008415935459, 77.9027867317199,
      77.9003351926803, 77.9005285230482, 77.9000508785247, 77.9000594608078,
      77.899951869324, 77.9000296643599, 77.8996485471725, 77.8988760626954,
      77.8981641850365, 77.897831325262, 77.8986775875091, 77.8971981537437,
      77.8967948708459, 77.8969011405046, 77.8960791035011, 77.8963215660826,
      77.8955955496981, 77.8945805831857, 77.895258092811, 77.8966495058943,
      77.8953484599659, 77.8953778567684, 77.8966572914127, 77.894176535929,
      77.8934699228411, 77.898703520712, 77.8969100112772, 77.8979218931371,
      77.896523061432, 77.8986147199308, 77.8936511066956, 77.8935393299252,
      77.8928588288493, 77.8943859808217, 77.8952815007463, 77.8958247236319,
      77.8919155098044, 77.891846943234, 77.8912682407039, 77.8918169360841,
      77.8927886016888, 77.8907837929824, 77.8908439262886, 77.8917167963298,
      77.8910981985245, 77.8907470968339, 77.890558076799, 77.890237300797,
      77.8945549866401, 77.893983207494, 77.8937906970622, 77.8951570473042,
      77.894939497646, 77.8953877742897, 77.8954213282119, 77.893849914197,
      77.89333691599, 77.8938367095202, 77.8945737793788, 77.8950823258151,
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
app.use("/whatsapp", WhatsAppMessage);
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
