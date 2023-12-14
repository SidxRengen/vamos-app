require("dotenv").config();
const express = require("express");
const AuthRoute = express.Router();
const nodemailer = require("nodemailer");
const User = require("../schema/UserSchema");
const History = require("../schema/History");
const { createClient } = require("redis");

//connecting to local redis for now
const client = createClient({
  password: `${process.env.REDIS_PASS}`,
  socket: {
    host: `${process.env.REDIS_ENDPOINT}`,
    port: process.env.REDIS_PORT,
  },
});

client.on("error", (err) => console.log("Redis Client Error", err));

client.connect().then(() => {
  console.log("connected!");
});

const generateVerificationCode = () => {
  //generating a 4 digit code
  const code = Math.floor(1000 + Math.random() * 9000);
  return code.toString();
};

const sendVerificationEmail = (email, verificationCode) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: `${process.env.COMPANY_MAIL}`,
      pass: `${process.env.COMPANY_PASS}`,
    },
  });

  const mailOpt = {
    from: `${process.env.COMPANY_MAIL}`,
    to: email,
    subject: "Verification email from Vamos",
    text: `Your verification code is ${verificationCode}`,
  };

  transporter.sendMail(mailOpt, (err, info) => {
    if (err) console.log("mail err: ", err);
    else {
      console.log("sent!");
    }
  });
};

AuthRoute.post("/signup", async (req, res) => {
  const { username, email, degree, branch, enrollment, phone, year, otp } =
    req.body;
  let verificationOTP;
  // try {
  if (client.isOpen) {
    verificationOTP = await client.get(`${email}`);

    if (parseInt(otp) === parseInt(verificationOTP)) {
      const isUserExist = await User.findOne({ email });
      if (!isUserExist) {
        try {
          const result = await User.create({
            username,
            email,
            enrollment,
            phone,
            year,
            branch,
            degree,
          });

          await History.create({
            history: [],
            userId: result._id,
          });

          res.send(result);
        } catch (error) {
          console.log("error", error);
        }
        await client.disconnect();
      } else {
        res.sendStatus(400); // either pass!=cpass or user already exist
      }
    } else {
      res.send("wrong otp").status(404);
    }
  } else {
    res.send("Client Disconnected").status(401);
  }

  // await client.disconnect();
}); //ok

AuthRoute.post("/login", async (req, res) => {
  const { email, otp } = req.body;

  let verificationOTP;
  try {
    if (client.isOpen) {
      verificationOTP = await client.get(`${email}`);

      if (parseInt(otp) === parseInt(verificationOTP)) {
        try {
          const user = await User.findOne({ email });
          if (!user) {
            res.send([]).status(401);
          } else {
            res.send(user).status(200);
            await client.disconnect();
          }
        } catch (error) {
          console.log("error: ", error);
        }
      } else {
        res.send("wrong otp").status(401);
      }
    } else {
      res.send("Client Disconnected").status(401);
    }
  } catch (err) {
    console.log(err);
  }
  // await client.disconnect();
}); //ok

AuthRoute.post("/verify-email", async (req, res) => {
  const { email } = req.body;

  const verificationCode = generateVerificationCode();
  sendVerificationEmail(email, verificationCode);
  try {
    await client.set(`${email}`, verificationCode);
    res.sendStatus(200);
  } catch (err) {
    res.send({ error: err });
  }
  // await client.disconnect();
}); //ok

AuthRoute.post("/edit/:userID", async (req, res) => {
  const userID = req.params.userID;
  const { username, email, degree, branch, enrollment, phone, year } = req.body;
  try {
    const updatedUser = await User.findByIdAndUpdate(
      userID,
      {
        username,
        email,
        phone,
        enrollment,
        degree,
        branch,
        year,
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }
    res.send(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
}); //ok for now

module.exports = AuthRoute;
