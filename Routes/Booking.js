require("dotenv").config();
const express = require("express");
const Booking = require("../schema/BookingSchema");
const BookingRoute = express.Router();

BookingRoute.post("/Booking", async (req, res) => {
  try {
    const {
      Name,
      PhoneNumber,
      Pickup,
      Dropoff,
      TimeOfPickup,
      SpecialReq,
      ShopName,
      Mode,
    } = req.body;

    const newBooking = new Booking({
      Name,
      PhoneNumber,
      Pickup,
      Dropoff,
      TimeOfPickup,
      ShopName,
      SpecialReq,
      Mode,
      Price: 0,
    });

    await newBooking.save();
    res
      .status(201)
      .json({ message: "Booking created successfully", booking: newBooking });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

BookingRoute.get("/Bookings", async (req, res) => {
  try {
    const customers = await Booking.find().populate("driver_details")?.sort({ createdAt: -1 });
    res.status(200).json(customers);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});

// Update booking price by ID
BookingRoute.put("/Booking/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { Price, driverId, Status } = req.body;

    if (!Price) {
      return res.status(400).json({ message: "Price is required" });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      { Price, Status: Status || "Assigned", driver_details: driverId },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json({
      message: "Booking price updated successfully",
      booking: updatedBooking,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: err.message });
  }
});
module.exports = BookingRoute;
