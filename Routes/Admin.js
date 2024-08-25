import dotenv from "dotenv";
dotenv.config();
const express = require("express");
const AdminRoute = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const AdminSchema = require("../schema/AdminSchema");

// const authMiddleware = (req, res, next) => {
//   const token = req.header("x-auth-token");
//   if (!token)
//     return res.status(401).json({ message: "No token, authorization denied" });

//   try {
//     const decoded = jwt.verify(token, "your_jwt_secret");
//     req.user = decoded.user;
//     next();
//   } catch (err) {
//     res.status(401).json({ message: "Token is not valid" });
//   }
// };

const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    let user = await AdminSchema.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    user = new AdminSchema({ username, email, password });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    res.status(200).json({ message: "Admin registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await AdminSchema.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = {
      id: user.id,
      role: user.role,
    };
    const JWT_SECRET = process.env.SECRET;
    jwt.sign(payload, JWT_SECRET, { expiresIn: 3600 }, (err, token) => {
      if (err) throw err;
      res.status(200).json({ token, payload });
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
AdminRoute.post("/signup", registerUser);
AdminRoute.post("/login", loginUser);

module.exports = AdminRoute;
