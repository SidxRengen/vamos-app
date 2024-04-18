require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const socketIo = require("socket.io");
const io = socketIo(server);
const helmet = require("helmet");
// const cookieParser = require('cookie-parser')
// const session = require('express-session')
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

// app.use(cookieParser());
// app.use(session({
//     secret: `${process.env.SECRET}`,
//     saveUninitialized:true,
//     resave:false
// }))

// Disconnect event;

app.use(helmet());
app.use(express.json());
// app.use(cors({
//     origin: `${process.env.FRONTEND_PORT}`,
//     credentials: true
// }))
app.use(cors());
io.on("connection", (socket) => {
  console.log("New taxi connected");

  // Listen for location updates from taxi
  socket.on("locationUpdate", (data) => {
    console.log("Taxi location update received:", data);

    // Save taxi location to database
    const taxiLocation = new TaxiLocation({
      ERickNumber: data.ERickNumber,
      latitude: data.latitude,
      longitude: data.longitude,
    });
    taxiLocation
      .save()
      .then(() => console.log("Taxi location saved to database"))
      .catch((err) =>
        console.error("Error saving taxi location to database", err)
      );
  });
});

app.use("/auth", AuthRoute);
app.use("/from-to", FromToRoute);
app.use("/drivers", DriverRoute);
app.use("/path", PathRoute);

app.get("/", (req, res) => {
  res.send({ home: "True" }).status(200);
});

app.listen(process.env.BACKEND_PORT, () => {
  console.log(`listening!`);
});

module.exports = app;
