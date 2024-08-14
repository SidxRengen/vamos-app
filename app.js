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
    // console.log("connected!");
  });

const AuthRoute = require("./Routes/Auth");
const DriverRoute = require("./Routes/Driver");
const PathRoute = require("./Routes/Path");
const currentRides = require("./schema/CurrentRides");
const Driver = require("./schema/DriverSchema");
const pendingRides = require("./schema/PendingRides");
const History = require("./schema/History");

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
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
    credentials: true,
  })
);

const server = http.createServer(app);

const io = socketIo(server, {
  path: "/driver/socket.io",
  cors: {
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});
io.on("connection", (socket) => {
  console.log("New taxi connected");

  // Listen for location updates from taxi
  socket.on("data", async (data) => {
    // console.log(data);
    console.log("Taxi location update received:", data);

    // Save taxi location to database
    let lat = [
      29.8717137, 29.87145722, 29.87114618, 29.87090678, 29.87067252,
      29.86972005, 29.86839243, 29.86847592, 29.86847592, 29.86670752,
      29.86831709, 29.8694202, 29.87056477, 29.86774025, 29.87056477,
      29.86757302, 29.86664112, 29.86585156, 29.86496993, 29.86328363,
      29.86459086, 29.86445898, 29.86353484, 29.86255724, 29.86286063,
      29.8621441, 29.86278818, 29.86304172, 29.86283703, 29.86233426,
      29.86160886, 29.86304042, 29.86241136, 29.86192986, 29.86218323,
      29.86218512, 29.86084124, 29.86208338, 29.86292077, 29.86283958,
      29.86372558, 29.8646746, 29.86428848, 29.86414495, 29.86408379,
      29.86432296, 29.86400034, 29.86386089, 29.86358137, 29.86350129,
      29.86257883, 29.86187868, 29.86285098, 29.86374419, 29.86311615,
      29.86448619, 29.86225086, 29.86318128, 29.86364184, 29.86519848,
      29.864264, 29.864264, 29.86469712, 29.86545149, 29.86612319, 29.86755136,
      29.86818218, 29.86876564, 29.86683778, 29.86742097, 29.8671857,
      29.86642522, 29.86525378, 29.86553012, 29.86480429, 29.86472969,
      29.86600499, 29.86796008,
    ];
    let log = [
      77.89487572, 77.89494066, 77.89500536, 77.89504486, 77.89509651,
      77.89565422, 77.895866, 77.8967253, 77.89663947, 77.897771, 77.89766908,
      77.8976748, 77.89837647, 77.89914966, 77.89955735, 77.90048432,
      77.90020537, 77.90101647, 77.90084159, 77.90278673, 77.90033519,
      77.90003371, 77.90005088, 77.90005946, 77.89995187, 77.90002966,
      77.89964855, 77.89891362, 77.89848447, 77.89783133, 77.89867759,
      77.89719815, 77.89693683, 77.89645672, 77.89633709, 77.89600369,
      77.89572716, 77.89460063, 77.89545894, 77.89646637, 77.89574862,
      77.8948313, 77.89678395, 77.89640801, 77.89654255, 77.89893347,
      77.89691001, 77.89831699, 77.89652377, 77.89888358, 77.89350629,
      77.89293766, 77.89316297, 77.8941983, 77.89395154, 77.89590418,
      77.89156437, 77.89097428, 77.89052367, 77.89011771, 77.89289112,
      77.89289112, 77.89084393, 77.89139271, 77.8910982, 77.89103436,
      77.89074898, 77.89013422, 77.89357603, 77.89368546, 77.89321017,
      77.89476373, 77.89504856, 77.89433301, 77.8941002, 77.8954741,
      77.89333692, 77.89380469,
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
      console.log("taxi.running : ", taxi?.running);
      if (taxi.running) {
        const updateResult = await TaxiLocation.findOneAndUpdate(
          { ERickId: data.ERickId },
          { loc: ind, lat: data?.latitude, long: data?.longitude },
          { new: true, upsert: true }
        );
        console.log("Taxi location updated:", updateResult);
        const rides = await currentRides
          .find()
          .populate("driver_details", "userId");
        io.emit("current_rides", rides);
        const rides1 = await pendingRides
          .find()
          .populate("driver_details", "userId");
        io.emit("pending_rides", rides1);
        const rides2 = await History.find().populate(
          "driver_details",
          "userId"
        );
        io.emit("history", rides2);
        const taxiLoc = await TaxiLocation.find();
        io.emit("taxi_location", taxiLoc);
      } else {
        console.log("taxi is not running!");
      }
    } catch (err) {
      console.error("Error updating taxi location:", err);
    }
  });
});

app.use("/auth", AuthRoute);
app.use("/from-to", FromToRoute);
app.use("/drivers", DriverRoute);
app.use("/path", PathRoute);

app.get("/", (req, res) => {
  res.send({ home: "True" }).status(200);
});
server.listen(PORT, () => {
  console.log(`WebSocket server running on ws://localhost:${PORT}/socket.io`);
});
// app.listen(process.env.BACKEND_PORT, () => {
//   console.log(`listening!`);
// });

module.exports = app;
